# FA-Digital · Fertigungsauftrag, Werkstatt und Nachkalkulation

Die Arbeitsvorbereitung plant einen Auftrag mit Arbeitsgängen und Zertifikaten. Werker buchen Zeiten, Unterbrechungen und Prüfergebnisse. Der Meister sieht die Halle und gibt Zertifikate frei. Das Controlling vergleicht Soll und Ist. Fünf Rollen arbeiten auf demselben lokalen Datenstand.

**Laufende Anwendung öffnen** · [FA-Digital auf diesem Rechner](http://localhost:18330/login). Die lokale Loginseite erklärt die Beispielkonten. Für Werker und Meister in zwei normalen Fenstern im zweiten Fenster den Host 127.0.0.1 verwenden.

## Erster Start

Voraussetzung ist laufendes Docker mit Compose. Im unabhängigen V3-Projekt beginnen. Den Schlüsselbefehl nur beim ersten Einrichten mit leerem APP_KEY ausführen.

```sh
cd laravel
test -f .env || cp .env.example .env
docker compose up -d --wait --build
docker compose exec app composer install --no-interaction
docker compose exec app php artisan key:generate
docker compose exec app php artisan migrate --seed
docker compose run --rm node ci
docker compose run --rm node run build
```

Für den Alltag genügen `docker compose up -d --wait` und `docker compose stop`. Laravel 13 und Livewire 4 laufen mit PHP 8.4/Apache, MariaDB 11.8 speichert den Zustand. Node 22 erzeugt die Frontend-Dateien. Die Neuinstallation braucht Internet. Datensicherung, Portwechsel und Hilfen für macOS, WSL2 und Linux stehen in der [Installationsanleitung](docs/developer/INSTALLATION_GUIDE.md).

## Projekt verstehen und vorführen

| Ich möchte … | Einstieg |
|---|---|
| die Anwendung bedienen | [Rollen und Seiten](laravel/README.md), [Werker-Terminal](docs/werker-terminal.md), [Vorführablauf](docs/presentation/DEMO.md) |
| einen Klick vom Formular bis SQL erklären | [Codebase Guide](docs/developer/CODEBASE_GUIDE.md), [Funktionsreferenz](docs/developer/FUNCTION_REFERENCE.md), [Glossar](docs/developer/GLOSSARY.md) |
| Fachregeln, Technik und KI nachvollziehen | [Fachkonzept](docs/academic/FACHKONZEPT.md), [DV-Konzept](docs/academic/DV_KONZEPT.md), [KI-Konzept](docs/academic/KI_KONZEPT.md), [Entwicklung und Teambeiträge](docs/academic/DEVELOPMENT_PROCESS.md) |
| Testergebnisse und Bewertung prüfen | [Testbericht](docs/quality/TEST_REPORT.md), [Regressionsmatrix](docs/quality/REGRESSION_TEST_MATRIX.md), [Bewertungsmatrix](docs/quality/ASSESSMENT_MATRIX.md), [Schlussaudit](docs/quality/FINAL_QUALITY_AUDIT.md) |
| Arbeit präsentieren oder fortführen | [Präsentation mit Notizen](docs/presentation/FA-Digital.pptx), [Änderungen](CHANGELOG.md), [Arbeitsregeln](AGENTS.md) |

laravel/ enthält die PHP-Anwendung und Tests, datenbank/ Schema, Sichten und Beispieldaten. Der HTML-Prototyp unter prototyp/ ist separat klickbar. doku/ enthält die ursprünglichen Kursunterlagen, docs/ die aktuelle Dokumentation und qa/ reproduzierbare Prüfer.

## Tests

Im Verzeichnis laravel ausführen. Die Prüfer schreiben in ihre **eigene Testdatenbank**.

```sh
docker compose -f compose.yaml -f compose.test.yaml up -d --build --wait
docker compose -f compose.yaml -f compose.test.yaml exec app vendor/bin/phpunit
```

Die umfassende Wiederholungsanleitung beschreibt SQL, Chrome und Sicherungsprobe. [Testbericht](docs/quality/TEST_REPORT.md) · [Anforderungsverfolgung](docs/quality/REQUIREMENTS_TRACEABILITY.md)

Die aktuellen Kursunterlagen liegen zusätzlich im editierbaren Word-Format vor. [Fachkonzept](docs/academic/FACHKONZEPT.docx) · [DV-Konzept mit Diagrammen](docs/academic/DV_KONZEPT.docx) · [KI-Konzept](docs/academic/KI_KONZEPT.docx)
