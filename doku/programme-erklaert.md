# Die Programme von FA-Digital, einfach erklärt

Alle Programme und Werkzeuge im Projekt: was sie sind, wofür wir sie nutzen und wo sie im Repository stecken. Stand: 03.12.2026, abgeglichen mit `FA-Digital_Nachschlagen_2026-12-03.pdf` und dem Code auf `main` vom 29.11.2026.

## Das Bild im Ganzen

FA-Digital hat zwei Teile, die unterschiedliche Programme brauchen:

```
Prototyp (Website)   GitHub Pages ──liefert fertige Dateien──▶ Browser
                     HTML + CSS + JavaScript, gespeichert wird im Browser

Laravel-App          Browser ──▶ Apache ──▶ PHP mit Laravel und Livewire ──▶ MariaDB
                     alles in Docker auf dem eigenen Rechner, http://localhost:8000
```

Das Restaurant-Bild aus dem Nachschlage-PDF: Der Browser ist der Gast, Apache der Kellner, PHP mit Laravel der Koch und die Datenbank das Lager. Beim Prototyp gibt es keinen Koch und kein Lager: GitHub Pages liefert nur fertige Dateien, den Rest macht JavaScript im Browser.

## 1. Im Browser: Prototyp und Oberfläche

| Programm | Was es ist und wofür wir es nutzen | Wo im Projekt |
|---|---|---|
| Browser | Zeigt Seiten an und führt JavaScript aus. Zeigt den Prototyp und die App | Chrome, Edge, Firefox |
| HTML | Sprache für das Gerüst einer Seite: Überschriften, Tabellen, Formulare, Knöpfe | `prototyp/*.html` |
| CSS | Legt das Aussehen fest: Farben, Abstände, Schriften | `prototyp/style.css` |
| JavaScript | Programmiersprache, die im Browser läuft. Im Prototyp füllt sie Tabellen aus den Testdaten, rechnet und reagiert auf Klicks | `prototyp/*.js` |
| localStorage | Speicher im Browser. Der Prototyp merkt sich dort neue Aufträge und den angemeldeten Test-Benutzer, nur in diesem einen Browser | `lesen()` und `schreiben()` in `gemeinsam.js` |

## 2. Die App: läuft auf dem Server, bei uns im Docker-Container

| Programm | Was es ist und wofür wir es nutzen | Wo im Projekt |
|---|---|---|
| Apache | Webserver: wartet auf Anfragen aus dem Browser und schickt Seiten zurück | im Container `app` |
| PHP 8.4 | Programmiersprache, die auf dem Server läuft, nicht im Browser. Prüft Rechte, holt Daten, baut die fertige Seite | `laravel/app/` |
| Laravel 13 | Framework, also ein Baukasten für PHP: Adressen, Datenbankzugriff, Anmeldung, Tests sind schon vorbereitet | `laravel/` |
| Livewire 4 | Erweiterung für Laravel. Ein Klick geht an den Server, der rechnet und schickt nur den geänderten Teil der Seite zurück. Eigenes JavaScript ist dafür nicht nötig | `app/Livewire/`, `resources/views/livewire/` |
| Blade | Vorlagensprache von Laravel: HTML mit Platzhaltern für Daten | `resources/views/` |
| Fortify | Laravel-Paket für Anmelden und Abmelden. Prüft E-Mail und Passwort gegen die Tabelle `benutzer` | `app/Providers/FortifyServiceProvider.php` |
| Artisan | Kommandozeilen-Werkzeug von Laravel, zum Beispiel `php artisan migrate` (Datenbank aufbauen) oder `db:seed` (Testdaten laden) | `laravel/artisan` |
| Composer | Lädt die PHP-Pakete, die die App braucht, zum Beispiel Laravel und Livewire | `composer.json`, Befehl `composer install` |
| MariaDB 11.8 | Datenbank `fa_digital` mit 14 Tabellen und 14 Sichten. Sie speichert alles dauerhaft. Man spricht mit ihr in SQL | `datenbank/*.sql`, Container `db` |
| Node 22 mit Vite und Tailwind | Werkzeuge, die CSS und JavaScript der App-Oberfläche bauen. Laufen nur bei Bedarf, nicht dauerhaft | `package.json`, `resources/css/app.css`, Container `node` |
| PHPUnit | Führt die automatischen Tests aus, in einer eigenen Testdatenbank `fa_digital_test` | `laravel/tests/` |

## 3. Werkzeuge drumherum

| Programm | Was es ist und wofür wir es nutzen | Wo im Projekt |
|---|---|---|
| Docker (Docker Desktop) | Startet Programme in fertigen Paketen, den Containern. Liefert Apache mit PHP, MariaDB und Node, damit alle im Team dieselbe Umgebung haben, egal ob Windows oder Mac | `laravel/compose.yaml`, `laravel/Dockerfile` |
| Container | Ein Paket mit einem Programm und allem, was es braucht. Bei uns drei: `app`, `db` und `node` | `compose.yaml` |
| Volume | Speicherort außerhalb des Containers. Dort liegen die Daten der Datenbank, damit sie einen Neustart überstehen | Volume `db-data` |
| Git | Hält jede Änderung am Code als Commit fest | auf jedem Rechner |
| GitHub | Plattform im Internet mit dem gemeinsamen Repository. Jeder lädt mit seinem eigenen Konto hoch | github.com/kusmitch2000-pixel/FA-Digital |
| GitHub Pages | Funktion von GitHub, die den Prototyp als Website ausliefert. Geht nur mit fertigen Dateien, also kein PHP und keine Datenbank | Repository, Settings, Pages |
| Claude Code | Die KI, die nach euren fachlichen Vorgaben Code, Tests und Kommentare geschrieben hat | `doku/KI-Konzept_Prompt-Protokoll.md` |
| XAMPP mit phpMyAdmin | Früher für die Datenbank gedacht. Für die App ersetzt Docker es, weil dort alle dieselben Versionen haben | für die App nicht nötig |

## 4. Ein Klick in der App, Schritt für Schritt

Beispiel: Die Arbeitsvorbereitung legt einen Auftrag an.

1. Der **Browser** schickt den Klick an **Apache** im Container `app`.
2. **Laravel** sucht in `routes/web.php` die passende Seite und prüft mit `config/fa.php`, ob die Rolle das darf.
3. Die **Livewire**-Komponente `AuftragAnlegen.php` prüft die Eingaben.
4. Die Action `app/Actions/Fertigung/AuftragAnlegen.php` schreibt den Auftrag in einer Transaktion in **MariaDB**: Auftrag, Zertifikate, Arbeitsgänge und Prüfpunkte. Entweder alles oder nichts.
5. Danach leitet die App zur Detailseite des neuen Auftrags weiter, mit der Meldung „Auftrag FA-… ist angelegt“. Jede Rolle, die sich anmeldet, sieht den neuen Auftrag.

## 5. Derselbe Klick im Prototyp

1. **GitHub Pages** hat dem Browser die Dateien geliefert: HTML, CSS und JavaScript.
2. **JavaScript** in `auftrag-anlegen.js` rechnet die Vorschau mit `vorkalkulation` aus `gemeinsam.js`.
3. Beim Speichern landet der Auftrag im **localStorage** des Browsers. Andere sehen ihn nicht, und in der Datenbank kommt nichts an.

## Sätze für die Präsentation

- „Der Prototyp besteht nur aus HTML, CSS und JavaScript. Er läuft online über GitHub Pages und speichert im Browser.“
- „Die App ist PHP mit Laravel und Livewire. Sie läuft in Docker auf localhost:8000 und speichert in unserer MariaDB-Datenbank `fa_digital`.“
- „Docker liefert PHP mit Apache, MariaDB und Node als fertige Pakete. So hat jeder im Team dieselbe Umgebung.“
- „Über Git und GitHub teilen wir den Code, nicht die Daten. Jeder hat seine eigene lokale Datenbank.“
