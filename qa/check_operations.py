"""Betriebliche Nachweise auf dem separaten V3-Prüfstack. Im Repository aufrufen."""
import argparse
import hashlib
import json
import os
import re
import secrets
from pathlib import Path
import shutil
import subprocess
from urllib.request import urlopen


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("check", choices=["assets", "persistence", "restore", "generator", "feedback"])
    args = parser.parse_args()
    root = Path(__file__).resolve().parents[1]
    docker = shutil.which("docker") or os.environ.get("DOCKER_BIN", "docker")
    compose = [docker, "compose", "-p", "fa-master-v3-tests", "-f", "compose.yaml", "-f", "compose.test.yaml"]

    def run(command, input_bytes=None, environment=None):
        return subprocess.run(command, cwd=root / "laravel", input=input_bytes, env=environment, stdout=subprocess.PIPE, check=True).stdout

    def get(path):
        with urlopen("http://127.0.0.1:18332/" + path, timeout=10) as response:
            assert response.status == 200
            return response.read()

    def db(command):
        return run(compose + ["exec", "-T", "db", "sh", "-ec", command])

    sql_client = 'mariadb --skip-column-names -u"$MARIADB_USER" -p"$MARIADB_PASSWORD" "$MARIADB_DATABASE"'
    if args.check == "assets":
        manifest = json.loads(get("build/manifest.json"))
        for item in manifest.values():
            path = "build/" + item["file"]
            assert get(path) == run(compose + ["exec", "-T", "app", "cat", "/var/www/html/public/" + path])
        assert b"FA-Digital" in get("login") and get("up") and len(get("css/production.css")) > 500
        print("PASS assets", len(manifest), "Manifest-Einträge, /login, /up und CSS")
    elif args.check == "generator":
        script = ('mkdir -p /tmp/qa/hilfsskripte; cp /project/datenbank/hilfsskripte/erzeuge-testdaten.js /tmp/qa/hilfsskripte/; '
                  'node /tmp/qa/hilfsskripte/erzeuge-testdaten.js; cmp /tmp/qa/02_testdaten.sql /project/datenbank/02_testdaten.sql; '
                  'for f in /project/prototyp/*.js /project/laravel/resources/js/*.js; do node --check "$f"; done')
        run([docker, "run", "--rm", "--network", "none", "--mount", f"type=bind,source={root},target=/project,readonly",
             "node:22-bookworm", "sh", "-ec", script])
        print("PASS generator · SQL bytegleich, JavaScript lesbar")
    elif args.check == "feedback":
        assert "prototyp/index.html" in (root / "index.html").read_text()
        assert "/issues/new?template=feedback.md" in (root / "index.html").read_text()
        assert (root / ".github/ISSUE_TEMPLATE/feedback.md").is_file()
        print("PASS feedback · Einstieg und Vorlage vorhanden")
    else:
        snapshot_query = "SELECT DATABASE(); SELECT auftragsnummer,status,menge FROM fertigungsauftrag ORDER BY auftragsnummer"
        snapshot = sql_client + ' -e "' + snapshot_query + '"'
        before = db(snapshot)
        assert before.startswith(b"fa_digital_test\n") and b"FA-1001" in before
        if args.check == "persistence":
            run(compose + ["stop"])
            run(compose + ["up", "-d", "--wait"])
            assert db(snapshot) == before
        else:
            # Frischer, netzloser MariaDB-Prozess. Dump und Ziel leben nur bis Containerende.
            owner = db(sql_client + ' -e "SELECT SUBSTRING_INDEX(CURRENT_USER(), CHAR(64), 1)"').decode().strip()
            if not re.fullmatch(r"[a-zA-Z0-9_]+", owner):
                raise ValueError("Für dieses Testwerkzeug einen einfachen lokalen Dienstkontonamen verwenden.")
            dump = db('exec mariadb-dump --single-transaction --skip-lock-tables --no-tablespaces -u"$MARIADB_USER" -p"$MARIADB_PASSWORD" "$MARIADB_DATABASE"')
            script = ('docker-entrypoint.sh mariadbd >/tmp/qa-db.log 2>&1 & pid=$!; '
                      'i=0; until mariadb -uroot -e "SELECT 1" >/dev/null 2>&1 && test "$(mariadb -N -uroot -e \'SELECT @@skip_networking\' 2>/dev/null)" = 0; do '
                      'i=$((i+1)); test "$i" -lt 90; sleep 1; done; '
                      'mariadb -uroot fa_digital_test; mariadb -N -uroot fa_digital_test -e "SELECT COUNT(*) FROM v_nachkalkulation_auftrag" >/dev/null; '
                      'mariadb -N -uroot fa_digital_test -e "' + snapshot_query + '"; kill "$pid"; wait "$pid"')
            # --network none und --tmpfs verhindern externe Verbindungen und dauerhafte Datenvolumes.
            result = run([docker, "run", "--rm", "-i", "--network", "none", "--tmpfs", "/var/lib/mysql",
                          "-e", "MARIADB_DATABASE=fa_digital_test", "-e", "MARIADB_USER=" + owner,
                          "-e", "MARIADB_PASSWORD", "-e", "MARIADB_ALLOW_EMPTY_ROOT_PASSWORD=1", "--entrypoint", "sh", "mariadb:11.8", "-ec", script], dump, dict(os.environ, MARIADB_PASSWORD=secrets.token_hex(24)))
            assert result == before
        print("PASS", args.check, "Aufträge:", len(before.splitlines()) - 1, "SHA256:", hashlib.sha256(before).hexdigest())


if __name__ == "__main__":
    main()
