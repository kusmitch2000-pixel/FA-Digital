# FA-Digital lokal betreiben

## Voraussetzungen

Git und ein laufender Docker-Dienst mit aktuellem Compose-Plugin. Die Testdatei verwendet `!override` (Compose ab 2.24.4). Auf macOS Docker Desktop entsprechend dem Prozessor (Apple Silicon oder Intel) starten. Unter Windows im Terminal einer WSL2-Distribution arbeiten, Docker Desktop mit deren WSL-Integration starten und den Checkout im Linux-Dateisystem ablegen. Unter Linux Docker Engine mit Compose-Plugin und eigenem Zugriff auf den Dienst verwenden. `docker version` und `docker compose version` müssen funktionieren. Der Erstaufbau lädt Images, Pakete und Build-Schriften. PHP, Composer, MariaDB und Node laufen in Containern.

## Erste Einrichtung

Wer V3 schon hat, öffnet den eigenen Projektordner. Für einen neuen Checkout den Branch des Pull Requests klonen und anschließend im neu angelegten Ordner beginnen.

```sh
git clone --branch optimized-v3 https://github.com/kusmitch2000-pixel/FA-Digital.git FA-Digital-docker_Optimized_V3
cd FA-Digital-docker_Optimized_V3
```

```sh
cd laravel
test -f .env || cp .env.example .env
```

Vor dem ersten Start bei Bedarf DB_PASSWORD in der privaten Datei ändern. DB_HOST=db bezeichnet den Docker-Dienst. APP_URL=http://localhost:18330 und APP_PORT=18330 passen zusammen. Der DB-Port bleibt intern. Vorhandene Schlüssel und lokale Zugangsdaten beibehalten.

```sh
docker compose up -d --wait --build
docker compose exec app composer install --no-interaction
# Einmalig, nur bei leerem APP_KEY
docker compose exec app php artisan key:generate
docker compose exec app php artisan migrate
docker compose exec app php artisan db:seed
docker compose run --rm node ci
docker compose run --rm node run build
docker compose ps
```

Die Anmeldung unter [localhost:18330](http://localhost:18330/login) listet die Entwicklungsrollen und ihre Beispieldaten im lokalen Modus auf. Der Seeder füllt eine neue Datenbank. Die Beispieldaten liegen im persönlichen Datenvolume. Git verteilt Quellcode, Migrationen und Testfixtures. Datenbankinhalte werden dabei nicht zwischen Teammitgliedern ausgetauscht.

## Tägliche Arbeit

```sh
docker compose up -d --wait
docker compose logs --tail=50 app db
docker compose exec app php artisan migrate:status
docker compose stop
```

Zum erneuten Öffnen wieder `docker compose up -d --wait` verwenden. Der Stopp lässt die Volumes bestehen. Änderungen an PHP und Blade erscheinen über den eingebundenen Projektordner. Änderungen am Vite-Einstieg brauchen einen neuen Build. Die Fachansichten laden auch das direkt ausgelieferte public/css/production.css. Ein ständig laufender Frontenddienst ist für diesen Ablauf entbehrlich.

Nach Übernahme freigegebener Git-Änderungen den eigenen Datenbestand sichern. Bei geänderten Images neu bauen, bei geänderter composer.lock Composer installieren, bei geänderter package-lock.json den Befehl für node ci ausführen und Assets bauen. Neue Migrationen mit php artisan migrate im App-Container anwenden. Für automatisierte Tests den [eigenen Prüfstack](../quality/TEST_REPORT.md) nutzen.

## Werker und Meister gleichzeitig sehen

Im ersten normalen Fenster [localhost](http://localhost:18330/login) als Tätigkeits-Werker anmelden, im zweiten [127.0.0.1](http://127.0.0.1:18330/login) als Meister. Beide Hostnamen verweisen auf dieselben Container. Der Browser speichert Cookies pro Host. Zwei gewöhnliche Fenster mit exakt derselben Adresse teilen ihre Sitzung. Für zusätzliche Konten getrennte Browserprofile verwenden. Beim Seed arbeitet „Drehen“ an AP-40. Nach einem Tätigkeitswechsel im zweiten Fenster die Hallenansicht lesen oder aktualisieren.

## Sicherung und Wiederherstellung

Im Verzeichnis laravel erzeugt dieser Befehl eine Sicherung im ignorierten Ordner backups. Die Datei enthält Fachdaten und Passwort-Hashes. Separat geschützt aufbewahren. Beim Kopieren einer Datenbank gegebenenfalls den privaten Anwendungsschlüssel getrennt sichern.

```sh
mkdir -p ../backups
(umask 077; set -C; docker compose exec -T db sh -ec 'exec mariadb-dump --single-transaction --skip-lock-tables --no-tablespaces -u"$MARIADB_USER" -p"$MARIADB_PASSWORD" "$MARIADB_DATABASE"' > "../backups/fa-digital-$(date +%Y%m%d-%H%M%S).sql")
```

Die geprüfte Wiederherstellung verwendet eine leere separate MariaDB derselben Versionslinie. Zuerst eine gleichnamige Datenbank und das im Dump genannte Dienstkonto einrichten. Mehrere Sichten benutzen SQL SECURITY DEFINER und können sonst bei der Wiederherstellung scheitern. Die automatisierte Probe liest ausschließlich die Prüfdatenbank und importiert in eine neue Instanz ohne Netzwerk. Sie prüft eine fachliche Sicht und die Auftragsübersicht. Details und Kommando stehen im Testbericht. Für manuelle Importe das Ziel separat identifizieren und Dump auf DROP, USE, Zeichensatz, Fremdschlüssel und Sichten prüfen. Der Auftraggeber benötigt keine Übernahme aus XAMPP.

**Datenverlust möglich.** down -v, migrate:fresh, migrate:reset, direkte Schema-Skripte oder der Import eines Dumps können Daten löschen. Sie gehören nicht zum Startablauf.

## Wenn etwas nicht funktioniert

| Beobachtung | Prüfung und Abhilfe |
|---|---|
| Port belegt | In der eigenen .env APP_PORT und APP_URL gemeinsam auf einen freien Port ändern, dann docker compose up -d. |
| Datenbankfehler | docker compose ps und docker compose logs db prüfen. DB_HOST muss db heißen. Das Ändern der .env ändert ein bereits initialisiertes DB-Konto nicht automatisch. |
| HTTP 500, Schreibfehler, Schlüssel fehlt | docker compose logs app und Laravel-Protokoll in storage/logs lesen. Fehlenden Schlüssel einmal erzeugen. Das Startskript berechtigt storage und bootstrap/cache für Apache. Unter Linux ggf. die Eigentümerschaft eigener bearbeiteter Dateien prüfen. |
| Fehlende Assets | /up und /login einzeln prüfen, dann node ci und Build wie oben ausführen. Beim Erstbuild Paket- und Schriftquellen erreichbar halten. |
| Alter Projektstand oder falsche Daten | Port und Compose-Projekt prüfen. V3 verwendet fa-master-v3. Der statische Einstieg unter prototyp/ öffnet ein getrenntes Browsermodell. |
