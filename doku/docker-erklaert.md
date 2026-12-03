# Was Docker bei FA-Digital genau macht

Docker baut und startet die Umgebung, in der die App läuft: Webserver, PHP und Datenbank, bei allen im Team gleich. Festgelegt ist das in zwei Dateien:

- `laravel/compose.yaml`: welche Container es gibt und wie sie zusammenhängen
- `laravel/Dockerfile`: wie das Paket für den Container `app` gebaut wird

Stand: 03.12.2026, abgeglichen mit dem Code auf `main` vom 29.11.2026.

## Was bei `docker compose up -d` passiert

1. Docker liest `compose.yaml`.
2. Fehlt das Paket (Image) für die App, baut Docker es nach dem `Dockerfile`. Das passiert beim ersten Mal oder mit `--build`.
3. Fehlt das Paket für die Datenbank, lädt Docker `mariadb:11.8` aus dem Internet.
4. Docker legt ein eigenes Netzwerk für die Container an und die Speicher (Volumes).
5. Docker startet `db` und prüft alle 5 Sekunden, ob die Datenbank bereit ist.
6. Erst dann startet Docker `app`. Dessen Startskript `docker/entrypoint.sh` legt ein paar Ordner an und startet Apache.
7. Docker leitet `localhost:8000` auf den Webserver im Container weiter.

## Was Docker für jeden Baustein tut

### Webserver Apache, im Container `app`

- Apache kommt fertig mit dem Paket `php:8.4-apache-bookworm`.
- Docker richtet ihn ein: Startordner ist `laravel/public/`, der Eingang der App. Umleitungen (`mod_rewrite`) sind eingeschaltet, damit jede Adresse bei Laravel ankommt (`docker/apache-laravel.conf`).
- Docker startet Apache beim Start des Containers.
- Docker öffnet eine Tür nach außen: Port 80 im Container wird zu `127.0.0.1:8000` auf dem eigenen Rechner. Weil die Adresse mit `127.0.0.1` beginnt, kommt nur dieser Rechner an die App heran.

### PHP, ebenfalls im Container `app`

- PHP 8.4 steckt im selben Paket.
- Docker installiert Erweiterungen, die die App braucht: `pdo_mysql` für die Verbindung zur Datenbank, `intl` und `mbstring` für Sprache und Umlaute, `bcmath` für genaues Rechnen mit Dezimalzahlen, `zip` für Composer und `opcache`, damit PHP schneller läuft.
- Docker bringt Composer mit und installiert damit die PHP-Pakete, zum Beispiel Laravel und Livewire.
- Docker bindet euren Code ein: Der Ordner `laravel/` ist im Container sichtbar, Änderungen gelten sofort. Der Ordner `datenbank/` ist nur lesend eingebunden, damit Laravel die SQL-Skripte ausführen kann. Die PHP-Pakete liegen in einem eigenen Speicher (`vendor`).

### Datenbank MariaDB, im Container `db`

- Docker baut hier nichts selbst, sondern nimmt das fertige Paket `mariadb:11.8`.
- Beim ersten Start legt MariaDB die Datenbank `fa_digital` und den Benutzer `fa_digital` an, mit den Werten aus `.env`. Das Passwort des Datenbank-Administrators (root) ist zufällig.
- Die Zeitzone ist `Europe/Berlin`, damit Zeitbuchungen stimmen.
- Ein Gesundheitstest (Healthcheck) prüft, ob die Datenbank bereit ist. Erst danach startet die App.
- Die Daten liegen im Volume `db-data`. Sie bleiben bei `docker compose stop` und `docker compose down` erhalten, nur `docker compose down -v` löscht sie.
- Die Datenbank ist nur im Netzwerk der Container erreichbar, unter dem Namen `db`. Einen Port nach außen hat sie nicht.
- Tabellen und Sichten legt nicht Docker an, sondern Laravel mit `php artisan migrate` aus euren SQL-Skripten.

### Node, im Container `node`, nur bei Bedarf

Startet nur mit `docker compose run --rm node …` und wird für die Seiten derzeit nicht gebraucht (siehe `programme-erklaert.md`).

## Was Docker nicht macht

Laut Nachschlage-PDF, Seite 6:

- Docker stellt die App nicht ins Internet.
- Docker teilt die Datenbank nicht im Team. Jeder hat seine eigene.
- Docker ersetzt nicht Git und GitHub. Den Code teilt ihr weiter über GitHub.

## Im Restaurant-Bild

Docker baut das Restaurant auf. Es richtet die Küche ein, also den Container `app` mit dem Kellner Apache und dem Koch PHP, dazu das Lager im Container `db`. Ein Gang verbindet beide, das ist das Netzwerk. Nach außen gibt es eine Tür, `localhost:8000`. Die Vorräte liegen in einem Keller, dem Volume `db-data`, der beim Abschließen nicht geräumt wird. Bei jedem im Team sieht das Restaurant gleich aus.

## Satz für die Präsentation

„Docker baut aus zwei Dateien unsere ganze Umgebung: einen Container mit dem Webserver Apache und PHP, der unsere App ausführt, und einen mit der Datenbank MariaDB. Docker verbindet beide, startet sie in der richtigen Reihenfolge und bewahrt die Daten in einem Volume auf.“
