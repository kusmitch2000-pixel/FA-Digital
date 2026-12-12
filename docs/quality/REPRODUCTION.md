# Wiederholung der technischen Prüfungen

Alle Namen sind lokal. Eine Neuerstellung des Originals für den Vergleich ist nur in einem neuen temporären Arbeitsverzeichnis vorgesehen. Ein Archiv des ursprünglichen GitHub-Commits enthält den identischen geschützten Quellstand und benötigt keinen Zugriff auf die Originaldateien.

## Isolierte Baseline

Diese Befehle in Bash oder Zsh im **V3-Projektstamm** ausführen. Die temporären Pfade bleiben in derselben Shell gültig. Für eine neue Wiederholung dürfen Port 18331 und der neu gewählte Compose-Name noch keiner anderen Instanz gehören.

```sh
release_dir="$PWD"
baseline_dir=$(mktemp -d)
git archive 65b12e40b109ab5b806f2e93fd78d3d65b0f61c3 | tar -x -C "$baseline_dir"
cd "$baseline_dir/laravel"
cp .env.example .env
export APP_PORT=18331 DB_DATABASE=fa_digital_test
python3 - <<'PY'
from pathlib import Path
import re, secrets
p = Path('.env')
text = p.read_text()
for key, value in {'APP_URL':'http://localhost:18331', 'APP_PORT':'18331',
                   'DB_DATABASE':'fa_digital_test', 'DB_PASSWORD':secrets.token_hex(24)}.items():
    if re.search('^' + key + '=', text, re.M):
        text = re.sub('^' + key + '=.*$', key + '=' + value, text, flags=re.M)
    else:
        text += '\n' + key + '=' + value + '\n'
p.write_text(text)
PY
base() { docker compose -p fa-baseline-repeat "$@"; }
base up -d --wait --build
base exec -T app composer install --no-interaction
base exec -T app php artisan key:generate
base exec -T app php artisan migrate --seed
base exec -T app vendor/bin/phpunit --colors=never
cp "$release_dir"/laravel/tests/Unit/SqlKommentarTest.php tests/Unit/
cp "$release_dir"/laravel/tests/Feature/{ProjektregressionTest,ReleaseQualityTest,OrderBoundaryTest}.php tests/Feature/
mkdir -p tests/Tools
cp "$release_dir/laravel/tests/Tools/database_examples.php" tests/Tools/
base exec -T app vendor/bin/phpunit --colors=never
base exec -T app php tests/Tools/database_examples.php
base run --rm node ci --no-fund --no-audit
base run --rm node run build
python3 "$release_dir/qa/browser_check.py" "$baseline_dir/prototyp" --app http://localhost:18331
base stop
unset APP_PORT DB_DATABASE
cd "$release_dir"
```

Der zweite PHPUnit-Lauf und der Browserlauf melden im unveränderten Original die dokumentierten Fehler. Beim Nachspielen in einer Shell mit errexit nach diesen erwarteten Ergebnissen die Folgeschritte separat ausführen. Der V3-Vergleich benutzt dieselben Prüfdateien, die in V3 eingecheckt sind. Der TestCase-Wächter gehört nur zur optimierten Implementierung. Temporäre Laufwerke der Baseline bleiben im gewählten Compose-Projekt.

## Weitere ausgeführte Befehle

Im V3-Ordner laravel bezeichnet dc die Funktion aus dem [Testbericht](TEST_REPORT.md). Beim Original wurden die gleichartigen Befehle mit der Baseline-Compose-Konfiguration ausgeführt.

```sh
dc exec -T app php -v
dc exec -T app php artisan --version
dc exec -T app php artisan route:list
dc exec -T app sh -ec 'find app routes config database tests -name "*.php" -exec php -l {} \;'
dc exec -T app vendor/bin/phpunit --filter 'SqlKommentarTest|AuftragAnlegenTest|ArbeitsvorbereitungTest'
dc exec -T app vendor/bin/phpunit --colors=never --log-junit /var/www/html/verified.xml
dc exec -T app vendor/bin/phpstan analyse --no-progress --memory-limit=512M
dc exec -T app vendor/bin/pint --test --format txt
dc exec -T app composer audit --locked --format=json --no-interaction
dc run --rm node audit --json
dc exec -T -e DB_HOST=127.0.0.1 -e DB_PORT=1 app php artisan migrate:status --no-ansi
dc exec -T -e DB_DATABASE=v2_guard_probe app vendor/bin/phpunit --stop-on-error --filter test_alle_tabellen_und_sichten
```

Die letzten beiden Prüfungen erwarten einen Fehler und wurden ausschließlich im Prüfstack ausgeführt. Die Testdatei prüft den Schemanamen bereits vor dem Laravel-Reset. Die SQL-Beispielprüfung prüft das Ziel zusätzlich. Die gesicherten JUnit-Berichte wurden auf sensible Ausgaben geprüft und die lange Login-HTML-Ausgabe im Originalbeleg gekürzt. Der HTML-Fehler, das Prüfergebnis und der Methodenname bleiben erkennbar. QA-Ausgaben werden nicht in die Containerimages kopiert.

Die letzte gezielte Runde für die Zuordnungsregel und Mengengrenzen verwendete `dc exec -T app vendor/bin/phpunit --filter 'OrderBoundaryTest|test_zuordnung_schuetzt'`. Alle drei Fälle bestanden mit 34 Assertions. Beim abschließenden Build wurde zusätzlich ein separates test-build-Volume eingerichtet. Dadurch schreiben Test-Node und Entwicklungs-Node ihre Build-Ergebnisse in unterschiedliche Ziele.
