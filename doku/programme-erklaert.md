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

## Die drei Grundbausteine der App: Webserver, PHP, Datenbank

Jede Web-Anwendung mit Datenbank braucht diese drei Programme. Jedes hat genau eine Aufgabe.

| Baustein | Was er macht | Im Restaurant | Bei FA-Digital |
|---|---|---|---|
| Webserver | Wartet ständig auf Anfragen aus dem Browser, zum Beispiel „Gib mir die Seite /halle“, und schickt die fertige Seite zurück. Rechnen kann er selbst nichts: Fertige Dateien wie Bilder oder CSS gibt er direkt heraus, alles andere reicht er an PHP weiter | Kellner | Apache im Container `app`. Er lauscht dort auf Port 80, Docker leitet `localhost:8000` dorthin |
| PHP | Programmiersprache, die auf dem Server läuft, nicht im Browser. In PHP ist die App geschrieben. Sie prüft Anmeldung und Rechte, holt Daten aus der Datenbank und baut daraus die HTML-Seite. Der Browser sieht nie PHP-Code, nur das Ergebnis | Koch | PHP 8.4 mit Laravel und Livewire, ebenfalls im Container `app`. Der Code liegt in `laravel/app/` |
| Datenbank MariaDB | Speichert alle Daten dauerhaft in Tabellen und rechnet in Sichten. PHP stellt ihr Fragen in SQL. Die Daten bleiben, auch wenn Webserver und PHP neu starten. MariaDB ist eine freie Abspaltung von MySQL und funktioniert fast gleich | Lager | MariaDB 11.8 im Container `db`, Datenbank `fa_digital`, Daten im Volume `db-data`. PHP erreicht sie unter dem Namen `db` (`DB_HOST=db` in `.env`) |

Drei Programme, aber zwei Container: Webserver und PHP stecken zusammen in `app`, die Datenbank läuft allein in `db`. Der dritte Container `node` baut nur bei Bedarf CSS und JavaScript.

### Beispiel: Die Meisterin öffnet die Hallenansicht

1. **Browser:** ruft `http://localhost:8000/halle` auf. Docker leitet die Anfrage an den Container `app`.
2. **Webserver:** Apache nimmt sie an und gibt sie an PHP weiter.
3. **PHP:** Laravel findet die Seite `/halle` und prüft mit `config/fa.php`, ob die angemeldete Rolle sie sehen darf.
4. **PHP fragt die Datenbank:** `Hallenansicht.php` holt die Zeilen der Sicht `v_hallenansicht`, sortiert nach Arbeitsplatz. Dazu kommen der Arbeitsvorrat, die Aufträge in der Werkstatt und die letzten Buchungen.
5. **Datenbank:** MariaDB rechnet die Sicht aus: Soll- und Ist-Zeit je Arbeitsplatz und die Ampel. Sie gibt die Zeilen an PHP zurück.
6. **PHP:** füllt mit den Zeilen die Blade-Vorlage `hallenansicht.blade.php` und erhält eine fertige HTML-Seite.
7. **Webserver:** Apache schickt die Seite an den Browser, der sie anzeigt.

### XAMPP heißt genau danach

A steht für Apache, M für MariaDB (früher MySQL) und P für PHP. XAMPP bündelt dieselben drei Bausteine. Docker liefert sie bei FA-Digital auch, nur bei allen im Team in derselben Version.

### Warum der Prototyp keinen davon braucht

GitHub Pages ist nur ein einfacher Webserver für fertige Dateien. Dahinter gibt es kein PHP und keine Datenbank. Deshalb rechnet im Prototyp JavaScript im Browser, und gespeichert wird im localStorage.

### Der Satz für die Präsentation

„Der Webserver nimmt die Anfrage aus dem Browser an, PHP führt unsere App aus und baut die Seite, und MariaDB speichert die Daten. Docker startet alle drei auf unserem Rechner.“

## Frontend und Backend

- **Frontend** ist alles, was im Browser läuft und was man sieht und bedient: HTML, CSS und JavaScript.
- **Backend** ist alles, was auf dem Server läuft und was man nicht sieht: Rechte prüfen, Abläufe ausführen, rechnen und speichern. Bei uns sind das PHP mit Laravel, die Datenbank MariaDB und der Webserver Apache.

Im Restaurant-Bild ist das Frontend der Gastraum mit Tisch und Speisekarte, das Backend sind Küche und Lager. Die Grenze ist die Anfrage vom Browser an den Server. Das Nachschlage-PDF (Seite 18) nennt drei Schichten: Der Browser ist das Frontend, die Laravel-App und MariaDB bilden das Backend.

| | Frontend | Backend |
|---|---|---|
| Wo es läuft | im Browser | auf dem Server, bei uns in Docker |
| Aufgabe | zeigen und bedienen | prüfen, rechnen, speichern |
| Sprachen | HTML, CSS, JavaScript | PHP, SQL |
| im Prototyp | alles: `prototyp/*.html`, `style.css`, die JS-Dateien | gibt es nicht |
| in der App | Blade-Vorlagen in `resources/views/`, `public/css/production.css`, das JavaScript von Livewire | Livewire-Komponenten in `app/Livewire/`, Actions in `app/Actions/`, `routes/web.php`, `config/fa.php`, MariaDB mit Tabellen und Sichten, Apache |

- **Der Prototyp ist ein reines Frontend.** Seine JS-Dateien übernehmen zwar Aufgaben eines Backends, also Daten, Rechnen und Speichern, laufen aber im Browser.
- **Die App hat beides.** Livewire verbindet beides: Die Blade-Vorlage beschreibt das Frontend, die gleichnamige PHP-Klasse gehört zum Backend, und das JavaScript von Livewire überträgt die Klicks dazwischen.
- **Arbeitsteilung im Team:** Ihr habt nicht nach Frontend und Backend aufgeteilt, sondern nach Fachbereichen. Zu jeder Seite gehören eine Blade-Vorlage (Frontend) und eine Livewire-Komponente (Backend) im selben Bereich (Nachschlage-PDF, Seite 19).

Beispiel „Rüsten starten“ im Werker-Terminal:

1. **Frontend:** Der Knopf steht in `terminal.blade.php`. Das JavaScript von Livewire schickt den Klick an den Server.
2. **Backend:** `Terminal.php` ruft `starten()` auf. Die Action `Werkstatt` schreibt die Zeitbuchung in MariaDB.
3. **Frontend:** Der Browser zeigt danach die Seite des laufenden Arbeitsgangs.

**Satz für die Präsentation:** „Das Frontend ist alles, was im Browser läuft: HTML, CSS und JavaScript. Das Backend läuft auf dem Server: PHP mit Laravel prüft Rechte und Abläufe, MariaDB speichert und rechnet. Unser Prototyp ist ein reines Frontend, die App hat beides.“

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
| Node 22 mit Vite und Tailwind | Aus der Laravel-Vorlage übernommen. Sie bauen `resources/css/app.css` und `resources/js/app.js` nach `public/build/`. Die Seiten von FA-Digital laden diese Dateien aber nicht (siehe „JavaScript in der App“), deshalb wird Node für die Vorführung derzeit nicht gebraucht | `package.json`, Container `node` (nur bei Bedarf) |
| PHPUnit | Führt die automatischen Tests aus, in einer eigenen Testdatenbank `fa_digital_test` | `laravel/tests/` |

### JavaScript in der App

Für die App schreibt ihr keine eigenen JS-Dateien. Das einzige JavaScript auf ihren Seiten ist das von Livewire. Es kommt über Composer mit dem Livewire-Paket und wird mit `@livewireScripts` in `resources/views/layouts/production.blade.php` geladen.

Statt JavaScript steht in der Blade-Vorlage ein `wire:`-Attribut. Beispiel aus dem Werker-Terminal:

```
terminal.blade.php:  <button wire:click="starten({{ $zeile->arbeitsgang_id }}, 'ruesten')">Rüsten starten</button>
Terminal.php:        public function starten(int $arbeitsgangId, string $taetigkeit): void
```

1. Der Werker klickt „Rüsten starten“.
2. Das JavaScript von Livewire schickt den Klick an den Server.
3. PHP führt dort die Methode `starten` aus und schreibt die Zeitbuchung in die Datenbank.
4. Livewire bringt die Antwort zurück in den Browser. Nach „Rüsten starten“ öffnet sich die Seite des laufenden Arbeitsgangs (`redirectRoute('terminal.aktiv')`). Bei anderen Klicks, etwa beim Wechsel zwischen Rüsten und Bearbeiten (`wechseln`), tauscht Livewire nur den geänderten Teil der Seite aus.

Gerechnet und gespeichert wird also in PHP. Das JavaScript überträgt nur Klicks und neue Inhalte.

Weitere Befunde im Code (Stand `main` vom 29.11.2026):

- Das Aussehen kommt aus `public/css/production.css`. Die Datei wird direkt geladen und muss nicht gebaut werden.
- `resources/js/app.js` ist leer, und `passkeys.js` wird von keiner Seite geladen. Beides stammt aus der Laravel-Vorlage.
- Keine Blade-Vorlage bindet die gebauten Dateien von Vite ein (`@vite`). Der Tipp im Nachschlage-PDF „Seite ohne Gestaltung: `docker compose run --rm node run build`“ ändert an den Seiten deshalb nichts.

Mit localhost hat das nichts zu tun. Entscheidend ist, wo gerechnet wird. Liefe die App online auf einem Server, bräuchte sie genauso keine eigenen JS-Dateien. Öffnet man den Prototyp über localhost, braucht er weiterhin seine.

### Wer holt die Daten, wer rechnet?

```
Prototyp:  JavaScript ──liest──▶ daten.js und Speicher im Browser        keine Datenbank
App:       Livewire-JS ──Klick──▶ PHP ──SQL──▶ MariaDB (rechnet in den 14 Sichten)
```

| | Prototyp | App |
|---|---|---|
| Woher kommen die Daten? | `daten.js` und der Speicher im Browser | Datenbank `fa_digital` |
| Wer spricht mit der Datenbank? | niemand, es gibt keine | nur PHP |
| Wer rechnet? | JavaScript in `gemeinsam.js` | die Datenbank in ihren Sichten, PHP an einzelnen Stellen |

**JavaScript spricht nie mit der Datenbank.** Im Prototyp gibt es keine. In der App schickt das JavaScript von Livewire nur Klicks an den Server, und erst PHP fragt die Datenbank. Das muss so sein: Könnte der Browser die Datenbank direkt erreichen, stünde ihr Passwort im Browser, und niemand könnte vorher die Rechte prüfen.

**Die Datenbank rechnet, aber nur in der App.** Die 14 Sichten rechnen bei jeder Abfrage neu: Soll- und Ist-Zeiten, Kosten, Ampeln, Hallenansicht, Nachkalkulation, Auswertung und Soll-Zeit-Vorschläge. `Nachkalkulation.php` sagt selbst: „Alle Zahlen kommen aus den Sichten `v_nachkalkulation_arbeitsgang` und `v_nachkalkulation_auftrag`.“ PHP rechnet nur an einzelnen Stellen, zum Beispiel die Vorschau beim Anlegen eines Auftrags in `AuftragAnlegen.php`.

**Im Prototyp rechnet JavaScript dieselben Formeln nach.** Weil er keine Datenbank hat, bildet `gemeinsam.js` die Sichten in JavaScript nach. Der Abschnitt heißt dort „Rechnen wie in den Sichten der Datenbank“, mit `vorkalkulation`, `nachkalkulation` und `ampel`. Die Formeln stehen also zweimal im Projekt: in SQL für die App und in JavaScript für den Prototyp. Deshalb zeigt der Prototyp für FA-1001 dieselben Zahlen wie das Nachschlage-PDF: 755,00 € Soll-Kosten und 799,67 € Ist-Kosten.

**Woher JavaScript im Prototyp seine Daten holt:**

1. **`daten.js`:** die Beispieldaten, also Arbeitsplätze, Artikel mit Arbeitsplan, Zertifikate, Aufträge und Benutzer. Dieselben wie in `02_testdaten.sql`. Die Datei enthält nur Daten und ändert sich nie.
2. **Speicher im Browser (localStorage):** alles, was jemand in diesem Browser angelegt oder geändert hat, zum Beispiel neue Aufträge, gelöschte Aufträge, die laufende Auftragsnummer, Artikel, Zertifikate und Arbeitsplätze.
3. **Das HTML selbst:** Auf manchen Seiten stehen Beispielzeilen fest im HTML, etwa in der Auftragsliste. Das Skript liest sie aus und ergänzt sie.

So entscheidet `gemeinsam.js`, welche Quelle gilt:

```
function alleArtikel() {
  return lesen(SPEICHER_ARTIKEL, null) || kopie(ARTIKEL_BEISPIEL);
}
```

Zuerst schaut das Skript im Speicher des Browsers nach. Steht dort nichts, nimmt es eine Kopie der Beispieldaten aus `daten.js`. Änderungen speichert `schreiben(...)`. Der Knopf „Beispieldaten zurücksetzen“ leert den Speicher, danach gelten wieder die Beispieldaten.

**Satz für die Präsentation:** „JavaScript spricht nie direkt mit der Datenbank. Im Prototyp holt es die Daten aus `daten.js` und dem Speicher des Browsers und rechnet nach denselben Formeln wie die Sichten. In der App fragt PHP die Datenbank, und die rechnet in ihren 14 Sichten.“

### Ist die Datenbank auf localhost verbunden?

Ja. Unter `http://localhost:8000` läuft die Laravel-App, und genau dort ist die Datenbank verbunden. Ohne Datenbank gibt es nur den Prototyp auf GitHub Pages.

| Adresse | Was läuft dort | Datenbank |
|---|---|---|
| `https://kusmitch2000-pixel.github.io/FA-Digital/` | Prototyp | keine |
| `http://localhost:8000` | Laravel-App in Docker | MariaDB `fa_digital`, verbunden über PHP |

Die Verbindung läuft zwischen den Containern, nicht über den Browser: PHP im Container `app` spricht mit MariaDB im Container `db`. Eingestellt ist sie in `laravel/.env`:

```
DB_CONNECTION=mysql
DB_HOST=db
DB_PORT=3306
DB_DATABASE=fa_digital
```

Docker startet `app` erst, wenn `db` bereit ist (`depends_on` mit `condition: service_healthy` in `compose.yaml`).

So lässt sich die Verbindung prüfen:

- `docker compose ps` zeigt, ob `app` und `db` laufen.
- `docker compose exec app php artisan db:show` zeigt die verbundene Datenbank mit ihren Tabellen.
- In der App einen Auftrag anlegen, abmelden und als Meisterin anmelden: Der Auftrag ist da, weil beide Rollen dieselbe Datenbank lesen.

### Ist die Laravel-App ein Teil von Docker?

Nein. Die Laravel-App ist euer Code, geschrieben in PHP, im Ordner `laravel/`. Docker ist nur das Werkzeug, das die Programme bereitstellt, mit denen dieser Code läuft. Von den drei Bausteinen gehört die App zu **PHP**: PHP führt sie aus.

```
Docker
├── Container app:   Webserver Apache + PHP 8.4  ──führt aus──▶  eure Laravel-App (Ordner laravel/)
├── Container db:    MariaDB 11.8 mit der Datenbank fa_digital (Daten im Volume db-data)
└── Container node:  nur bei Bedarf, für die Seiten derzeit nicht gebraucht
```

| Baustein | Container | Woher er kommt |
|---|---|---|
| Webserver Apache | `app` | fertiges Programm aus dem Docker-Image `php:8.4-apache-bookworm` |
| PHP 8.4 | `app` | aus demselben Image, dazu die Erweiterung `pdo_mysql`, mit der PHP die Datenbank erreicht |
| Laravel-App | läuft in `app` | euer Code im Ordner `laravel/`, in den Container eingebunden. Änderungen sind sofort sichtbar |
| MariaDB | `db` | fertiges Programm aus dem Image `mariadb:11.8`. Tabellen und Sichten kommen aus euren Skripten in `datenbank/` |

Im Restaurant-Bild: Docker stellt die Räume. Im Container `app` stehen der Kellner Apache und der Koch PHP. Die Laravel-App ist das Rezeptbuch, nach dem der Koch arbeitet. Der Container `db` ist das Lager mit MariaDB.

Laut `compose.yaml` bindet Docker den Ordner `laravel/` in den Container `app` ein, und den Ordner `datenbank/` nur lesend, damit Laravel die SQL-Skripte ausführen kann. Apache zeigt auf `laravel/public/`, den Eingang der App, und ist auf dem eigenen Rechner unter `localhost:8000` erreichbar.

**Satz für die Präsentation:** „Unsere Laravel-App ist PHP-Code. Docker startet zwei Container: `app` mit dem Webserver Apache und PHP, das unsere App ausführt, und `db` mit der Datenbank MariaDB.“

### Wie wichtig sind die JS-Dateien für Docker?

Fast gar nicht. Docker ist die Arbeitsumgebung der App, und die App braucht keine eigenen JS-Dateien.

| JavaScript | Wo es liegt | Wichtig für Docker und die App? |
|---|---|---|
| die 12 Dateien des Prototyps | `prototyp/` | nein. Der Ordner liegt außerhalb von `laravel/`, Docker bindet ihn nicht ein und kopiert ihn nicht ins Image. Die Dateien gelangen nie in einen Container |
| `resources/js/app.js` | `laravel/` | nein, die Datei ist leer |
| `resources/js/passkeys.js` | `laravel/` | nein, keine Seite lädt sie |
| `vite.config.js` | `laravel/` | nur für den Container `node`, der für die Seiten derzeit nicht gebraucht wird |
| das JavaScript von Livewire | im Paket `livewire/livewire`, das Composer installiert | ja, es überträgt die Klicks. Es kommt automatisch mit dem Paket, ihr pflegt es nicht selbst |

Auch beim Start läuft kein JavaScript: `docker/entrypoint.sh` legt nur Ordner an und startet Apache.

Die JS-Dateien des Prototyps sind dafür umso wichtiger für die Website auf GitHub Pages. Ohne sie bleiben die meisten Seiten leere Gerüste (siehe `prototyp-html-und-skripte.md`). Die beiden Teile haben also getrennte Arbeitsumgebungen: Der Prototyp braucht nur einen Browser, die App braucht Docker.

**Satz für die Präsentation:** „Für Docker spielen unsere JS-Dateien keine Rolle. Sie gehören zum Prototyp, der ohne Docker im Browser läuft. In der App läuft nur das JavaScript von Livewire, und das kommt mit dem Paket.“

### Wofür brauchen wir die JS-Dateien dann überhaupt?

Für die Website, also den Prototyp. Sie läuft nicht über localhost, sondern online über GitHub Pages und offline aus dem Abgabeordner. Über localhost läuft nur die App.

| | Website (Prototyp) | App |
|---|---|---|
| Wo sie läuft | online über GitHub Pages, offline aus dem Abgabeordner | nur auf `localhost:8000`, wenn Docker läuft |
| Eigene JS-Dateien | 12, ohne sie bleiben die meisten Seiten leer | keine |
| Wer sie sehen kann | jeder mit dem Link, der Professor im Abgabeordner | nur, wer vor diesem Rechner sitzt |

Dafür braucht ihr den Prototyp und damit die JS-Dateien:

1. **Abgabe:** Im Abgabeordner liegt als `01_Website` der Prototyp, nicht die App (Nachschlage-PDF, Seite 13). Wer die Abgabe öffnet, sieht also den Prototyp, und der funktioniert nur mit seinen JS-Dateien. Elf der zwölf Anwendungsfälle lassen sich darin zeigen (Seite 23).
2. **Ohne Installation:** Jeder kann online durchklicken, ohne Docker und ohne Datenbank.
3. **Feedback:** Die Startseite führt zum Prototyp und zu „Feedback geben“ auf GitHub.
4. **Reserve:** Startet Docker auf dem Vorführrechner nicht, zeigt der Prototyp trotzdem die Abläufe.

Der Prototyp war außerdem zuerst da. Er entstand am 28.09. mit dem Fachkonzept, um die Abläufe zu zeigen, die App erst ab dem 11.10.

**Satz für die Präsentation:** „Unsere JS-Dateien gehören zum Prototyp. Er läuft online und im Abgabeordner ohne Installation, deshalb kann jeder die Abläufe durchklicken. Die App läuft in Docker auf localhost und braucht keine eigenen JS-Dateien.“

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
- „Docker liefert PHP mit Apache und MariaDB als fertige Pakete. So hat jeder im Team dieselbe Umgebung.“
- „Über Git und GitHub teilen wir den Code, nicht die Daten. Jeder hat seine eigene lokale Datenbank.“
