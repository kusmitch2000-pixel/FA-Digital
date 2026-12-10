"""Erzeugt den deutschen Quellindex aus expliziten Projektverzeichnissen, ohne Laravel zu starten."""
from pathlib import Path
import re
from html import unescape
from urllib.parse import quote

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "docs/developer/FUNCTION_REFERENCE.md"
GROUPS = {
    "HTTP, Anmeldung und Framework-Einstieg": ["laravel/public/index.php", "laravel/artisan", "laravel/bootstrap/*.php", "laravel/routes/*.php", "laravel/app/Http/**/*.php", "laravel/app/Providers/*.php"],
    "Interaktive PHP-Seiten": ["laravel/app/Livewire/**/*.php"],
    "Fachregeln, Berechnung und Ausgabe": ["laravel/app/Actions/**/*.php", "laravel/app/Support/*.php", "laravel/app/helpers.php"],
    "Datenmodell und Installation der Daten": ["laravel/app/Models/*.php", "laravel/database/**/*.php", "datenbank/*.sql", "datenbank/hilfsskripte/*.js"],
    "Vorlagen, Texte und Darstellung": ["laravel/resources/views/**/*.php", "laravel/resources/css/*.css", "laravel/resources/js/*.js", "laravel/public/css/*.css", "laravel/lang/**/*.php"],
    "Konfiguration, Bau und Start": ["laravel/config/*.php", "laravel/vite.config.js", "laravel/docker/*", "laravel/Dockerfile", "laravel/compose*.yaml", "laravel/.env.example", "laravel/.dockerignore", "laravel/public/.htaccess", "laravel/public/robots.txt", "laravel/composer.json", "laravel/package.json", "laravel/phpunit.xml", "laravel/pint.json", "laravel/phpstan.neon"],
    "Klickmodell und historische Abgabeansichten": ["index.html", "prototyp/*.js", "prototyp/*.html", "prototyp/*.css", "doku/**/*.js", "doku/**/*.html"],
    "Automatisierte Prüfung und Register": ["laravel/tests/**/*.php", "qa/*.py"],
}
METHOD = re.compile(r"\bfunction\s+(&?\w+)\s*\(([^)]*)\)\s*(?::\s*([?\w\\|]+))?")
DB = re.compile(r"""(?:DB::table|Schema::(?:create|table|dropIfExists)|->(?:join|leftJoin))\(\s*['"]([a-z0-9_]+)['"]""")
EVENT = re.compile(r"""wire:(click|submit|change|poll|model)(?:\.[\w.]+)?\s*=\s*"([^"]+)"|addEventListener\(\s*['"]([^'"]+)['"]""")
PURPOSE = {
    "public/index.php": "Apache übergibt den HTTP-Request an Laravel und schickt die Antwort an den Browser.",
    "bootstrap/app.php": "Baut die Anwendung auf und registriert Routing, Middleware und Fehlerbehandlung.",
    "app/helpers.php": "Formatiert Geld, Zeiten, Datumswerte und Status für die deutsche Anzeige.",
    "routes/web.php": "Verbindet Webadressen mit Komponenten, Controllern und erforderlichen Rechten.",
    "routes/console.php": "Registriert Artisan-Kommandos einschließlich der interaktiven Admin-Erstanlage.",
    "config/fa.php": "Ordnet Rollenrechte, Statusbezeichnungen und weitere Fachkonfiguration zu.",
    "config/arbeitsgang_werker.php": "Legt die lokalen Tätigkeitskonten und ihre Zuordnung für den Seeder fest.",
    "resources/js/app.js": "Frontend-Einstieg im Build. Der derzeitige Einstieg enthält keine eigene Bedienlogik.",
    "resources/js/passkeys.js": "Registriert die optionale Passkey-Integration. Die Fortify-Funktionsliste aktiviert sie im Fachsystem nicht.",
    "public/css/production.css": "Gestaltet die Laravel-Fachseiten und die Loginansicht. Die Browserprüfung lädt das Stylesheet per HTTP.",
    "01_schema.sql": "Legt die 14 ursprünglichen Fachrelationen mit Schlüsseln und Integritätsbedingungen an.",
    "02_testdaten.sql": "Befüllt das Fachschema mit synthetischen Beispielen und zeitbezogenen Vorgängen.",
    "03_sichten.sql": "Berechnet zentrale Leseansichten auf denselben Fachdaten.",
    "04_abfragen.sql": "Enthält eigenständig ausführbare Auswertungen und SELECT-Beispiele.",
    "05_beispielablaeufe.sql": "Führt fachliche Schreib- und Kontrollschritte in rückrollbaren Beispielen aus.",
    "Dockerfile": "Baut Apache mit PHP, benötigten Erweiterungen und Composer.",
    "compose.yaml": "Verbindet Webanwendung, interne Datenbank, Werkzeuge und Entwicklungsvolumes.",
    "compose.test.yaml": "Setzt Prüfport, Testschema, separate Datenträger und Cookie für automatisierte Tests.",
    ".env.example": "Beschreibt die lokal zu setzenden Werte. Ein privater Schlüssel entsteht erst bei der Installation.",
    "docker/entrypoint.sh": "Legt beschreibbare Laravel-Verzeichnisse an und startet Apache.",
    "vite.config.js": "Verbindet CSS/JS und Schriftressourcen mit dem Laravel-Vite-Build.",
    "public/.htaccess": "Leitet nicht direkt vorhandene Pfade an den Laravel-Einstieg weiter.",
}
DEFAULT = {
    "HTTP, Anmeldung und Framework-Einstieg": "Startet oder verbindet HTTP-/CLI-Verarbeitung innerhalb von Laravel.",
    "Interaktive PHP-Seiten": "Livewire-Komponente. Liest den Seitenzustand und liefert eine Blade-Ansicht. Bedienelemente können die unten genannten Methoden auslösen.",
    "Fachregeln, Berechnung und Ausgabe": "Kapselt Fachentscheidungen oder Berechnungen für die aufrufenden Komponenten.",
    "Datenmodell und Installation der Daten": "Definiert Datenstruktur, Beziehungen oder einen Schritt beim Aufbau des Fachbestands.",
    "Vorlagen, Texte und Darstellung": "Erzeugt sichtbare Inhalte oder Meldungen für die zugehörige Laravel-Seite.",
    "Konfiguration, Bau und Start": "Konfiguriert den im Dateinamen bezeichneten Laufzeitdienst oder Prüfschritt.",
    "Klickmodell und historische Abgabeansichten": "Eigenständige statische Ausgabe oder Browserlogik. Eingaben gelten im lokalen Browserkontext.",
    "Automatisierte Prüfung und Register": "Prüf- oder Dokumentationswerkzeug. Methodennamen benennen die kontrollierten Verhaltensweisen.",
}


def unique(items):
    return list(dict.fromkeys(items))


def prose_before(text, offset):
    comment = re.search(r"/\*\*((?:(?!\*/).)*)\*/\s*$", text[:offset], re.S)
    if comment:
        for line in comment[1].splitlines():
            line = line.strip(" *\n")
            if line and not line.startswith("@"):
                return line
    return ""


def describe(path, src, group):
    for suffix, purpose in PURPOSE.items():
        if path.as_posix().endswith(suffix):
            return purpose
    defined = re.search(r"^(?:(?:abstract|final) )?(class|trait|interface) (\w+)", src, re.M)
    if defined:
        first = prose_before(src, defined.start())
        if first:
            return first
    if path.suffix == ".html":
        title = re.search(r"<title>(.*?)</title>", src, re.I | re.S)
        if title:
            return "Browserseite „" + unescape(title[1].strip()) + "“. " + DEFAULT[group]
    return DEFAULT[group]


def link(path, line=None):
    target = "../../" + quote(path.as_posix()) + (f"#L{line}" if line else "")
    return f"[{path.as_posix()}]({target})"


def method_rows(src):
    methods = list(METHOD.finditer(src))
    for index, method in enumerate(methods):
        body = src[method.end():methods[index + 1].start() if index + 1 < len(methods) else len(src)]
        line = src.count("\n", 0, method.start()) + 1
        context = prose_before(src, src.rfind("\n", 0, method.start()) + 1)
        rel = re.search(r"->(belongsTo|hasMany|hasOne|belongsToMany)\((\w+)::class", body)
        calls = unique(re.findall(r"\b([A-Z][\w]+)::(\w+)\(", body))
        delegates = unique(re.findall(r"\$this->(\w+)\(", body))
        tables = unique(DB.findall(body))
        parts = [context] if context else []
        if rel:
            parts.append("Eloquent-" + rel[1] + " zu " + rel[2])
        if tables:
            parts.append("SQL " + ", ".join(tables))
        if calls or delegates:
            parts.append("Aufrufe " + ", ".join([a + "::" + b for a, b in calls][:5] + delegates[:4]))
        if not parts:
            parts.append("Details im verlinkten Methodenrumpf")
        signature = method[1] + "(" + " ".join(method[2].split()) + ")" + (f" → {method[3]}" if method[3] else "")
        yield line, signature, ". ".join(parts)


def build():
    sections = []
    count = symbols = 0
    for group, patterns in GROUPS.items():
        sections.extend(["", "## " + group, ""])
        files = sorted({p.relative_to(ROOT) for pattern in patterns for p in ROOT.glob(pattern) if p.is_file()})
        for path in files:
            count += 1
            src = (ROOT / path).read_text()
            sections.extend(["", "### " + link(path), "", describe(path, src, group), ""])
            if path.suffix == ".php" and ".blade." not in path.name:
                related = unique(re.findall(r"^use (App\\[^;]+);", src, re.M))
                if related:
                    sections.append("Direkte Projektabhängigkeiten: " + ", ".join(f"`{dep}`" for dep in related) + ".\n")
                for line, signature, explanation in method_rows(src):
                    sections.append(f"- [Z. {line}](../../{quote(str(path))}#L{line}) `{signature}` — {explanation}.")
                    symbols += 1
                if path.name in ("web.php", "console.php"):
                    for match in re.finditer(r"(?:Route::(livewire|get)|Artisan::(command))\('([^']+)'([^\n]*)", src):
                        component = re.search(r"(\w+)::class", match[4])
                        sections.append(f"- `{match[1] or match[2]} {match[3]}`" + (f" → {component[1]}" if component else ""))
            elif path.suffix in (".html", ".js", ".php"):
                for m in re.finditer(r"\bfunction\s+(\w+)\(([^)]*)\)|(?:^|\n)\s*(?:const|let)\s+(\w+)\s*=\s*(?:async\s+)?(?:\(([^)]*)\)|\w+)\s*=>", src):
                    line = src.count("\n", 0, m.start()) + 1
                    sections.append(f"- [Z. {line}](../../{quote(str(path))}#L{line}) `{m[1] or m[3]}({m[2] or m[4] or ''})`")
                    symbols += 1
                events = unique((m[1] + " → " + m[2] if m[1] else m[3]) for m in EVENT.finditer(src))
                if events:
                    sections.append("\nGebundene Ereignisse und Felder: " + ", ".join(f"`{x}`" for x in events) + ".")
            elif path.suffix == ".sql":
                names = unique(re.findall(r"(?im)^(?:CREATE (?:OR REPLACE VIEW|TABLE)|INSERT INTO)\s+`?(\w+)", src))
                if names:
                    sections.append("SQL-Objekte: " + ", ".join(f"`{name}`" for name in names) + ".")
            elif path.suffix == ".py":
                sections.extend("- `" + name + "`" for name in re.findall(r"^\s*(?:def|class) (\w+)", src, re.M))
    header = f"""# Funktions- und Dateireferenz

**{count} Dateien** aus den explizit aufgeführten Quell- und Prüfverzeichnissen. Das Register listet {symbols} benannte PHP-/JavaScript-Deklarationen sowie Routen, UI-Bindungen und SQL-Objekte. Eine Suchanfrage wie `fertigMelden` oder `v_nachkalkulation_auftrag` verbindet Bedienung, PHP und Datenbank. Die ausgewiesenen SQL- und Methodenaufrufe geben statische Anhaltspunkte. Dynamische Aufrufe über Livewire, Modellbeziehungen und Framework-Konventionen erschließt der [Codebase Guide](CODEBASE_GUIDE.md).

Die erwartete Wirkung, Eingabe, Rolle und zugehörigen Prüfungen stehen je Fachvorgang in der [Funktionsbaseline](../quality/FUNCTIONAL_BASELINE.md) und der [Matrix](../quality/REGRESSION_TEST_MATRIX.md). Ein `void`-Ergebnis bedeutet, dass etwa ein Datensatz oder der Zustand einer Seite verändert werden kann, ohne einen Wert zurückzuliefern. Das Register entsteht mit `python3 qa/build_reference.py` aus Kommentaren, Signaturen und Aufrufstellen. Composer-/npm-Fremdcode, Lockfile-Einträge, Binärbilder, erstellte Berichte und Build-Ausgaben sind keine eigenen Fachfunktionen.
"""
    OUT.write_text(header + "\n".join(sections) + "\n")


if __name__ == "__main__":
    build()
