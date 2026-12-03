# Die App auf localhost starten: was wir brauchen

Alles, was nötig ist, um die Laravel-App unter `http://localhost:8000` zu starten. Stand: 03.12.2026, abgeglichen mit `README.md`, `docs/docker-team-guide.md`, dem Nachschlage-PDF und dem Code auf `main`.

## 1. Auf dem Rechner installiert

| Was | Wofür |
|---|---|
| Docker Desktop mit Compose v2 | stellt den Webserver Apache mit PHP und die Datenbank MariaDB bereit. Unter Windows mit WSL2, das Repository dann am besten im Linux-Dateisystem von WSL ablegen |
| Git | holt den Code von GitHub und hält ihn aktuell |
| ein Browser | zeigt die App an |
| Internet, nur bei der ersten Einrichtung | lädt die Docker-Images und die PHP-Pakete. Danach läuft die App ohne Internet |

**Nicht nötig:** PHP, Composer, Node, MariaDB oder XAMPP auf dem Rechner. Das alles steckt in den Containern.

## 2. Aus dem Repository

| Was | Wofür |
|---|---|
| Ordner `laravel/` | die App selbst, also euer PHP-Code mit `compose.yaml` und `Dockerfile` |
| Ordner `datenbank/` | die SQL-Skripte. Die App baut daraus Tabellen, Sichten und Testdaten. Er muss neben `laravel/` liegen, deshalb das ganze Repository klonen |
| Datei `laravel/.env` | Einstellungen wie Datenbankzugang, Port und geheimer Schlüssel. Entsteht als Kopie von `.env.example` und gehört nicht ins Repository |

**Nicht nötig:** der Ordner `prototyp/` mit seinen JS-Dateien und GitHub Pages.

## 3. Einmalige Einrichtung

Im Terminal:

```sh
git clone https://github.com/kusmitch2000-pixel/FA-Digital.git
cd FA-Digital/laravel
cp .env.example .env                                         # Einstellungen anlegen
docker compose up -d --build                                 # Container bauen und starten
docker compose exec app composer install --no-interaction    # PHP-Pakete wie Laravel und Livewire
docker compose exec app php artisan key:generate             # geheimer Schlüssel der App
docker compose exec app php artisan migrate                  # 14 Tabellen und 14 Sichten anlegen
docker compose exec app php artisan db:seed                  # Testdaten und Test-Benutzer laden
```

Die README nennt danach noch `docker compose run --rm node ci` und `docker compose run --rm node run build`. Laut Code lädt keine Seite die dabei gebauten Dateien, deshalb sind die beiden Befehle zum Starten nicht nötig. Sie schaden aber nicht.

`docs/docker-team-guide.md` klont noch den Branch `chore/docker-development`. Inzwischen ist alles auf `main`, deshalb reicht der Befehl oben ohne `--branch`.

## 4. Jedes Mal zum Starten

1. Docker Desktop starten und warten, bis es läuft.
2. Terminal im Ordner `FA-Digital/laravel` öffnen.
3. `docker compose up -d` startet die Container.
4. `docker compose ps` prüft, ob `app` und `db` laufen.
5. Im Browser `http://localhost:8000` öffnen und anmelden, zum Beispiel als Admin `sven.petersen@fa-digital.de` mit dem Passwort `fa-digital`. Das Passwort gilt nur für die Testdaten.
6. Zum Schluss `docker compose stop`. Die Daten bleiben erhalten.

Nach einem `git pull`: bei einer neuen Migration `docker compose exec app php artisan migrate`, bei geändertem `Dockerfile` oder `compose.yaml` `docker compose up -d --build`.

## 5. Was dann im Hintergrund läuft

| Container | Inhalt |
|---|---|
| `app` | Apache und PHP 8.4, führt euren Code aus `laravel/` aus |
| `db` | MariaDB 11.8 mit der Datenbank `fa_digital`. Die Daten liegen im Volume `db-data` |

## 6. Vor der Vorführung nicht verwenden

`docker compose down -v`, `php artisan migrate:fresh` und `php artisan migrate:reset` löschen die Datenbank oder leeren alle Tabellen.

## Wenn etwas nicht geht

| Problem | Lösung |
|---|---|
| Seite lädt nicht | Läuft Docker Desktop? Dann `docker compose ps` und `docker compose up -d` |
| Port 8000 belegt | in `.env` `APP_PORT` und `APP_URL` gemeinsam ändern, dann `docker compose up -d` |
| Fehler zur Datenbank | `docker compose logs db` ansehen. In `.env` muss `DB_HOST=db` stehen |
| Tabellen fehlen | `docker compose exec app php artisan migrate`, danach `db:seed` |
