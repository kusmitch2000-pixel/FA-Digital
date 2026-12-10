# Funktions- und Dateireferenz

**178 Dateien** aus den explizit aufgeführten Quell- und Prüfverzeichnissen. Das Register listet 426 benannte PHP-/JavaScript-Deklarationen sowie Routen, UI-Bindungen und SQL-Objekte. Eine Suchanfrage wie `fertigMelden` oder `v_nachkalkulation_auftrag` verbindet Bedienung, PHP und Datenbank. Die ausgewiesenen SQL- und Methodenaufrufe geben statische Anhaltspunkte. Dynamische Aufrufe über Livewire, Modellbeziehungen und Framework-Konventionen erschließt der [Codebase Guide](CODEBASE_GUIDE.md).

Die erwartete Wirkung, Eingabe, Rolle und zugehörigen Prüfungen stehen je Fachvorgang in der [Funktionsbaseline](../quality/FUNCTIONAL_BASELINE.md) und der [Matrix](../quality/REGRESSION_TEST_MATRIX.md). Ein `void`-Ergebnis bedeutet, dass etwa ein Datensatz oder der Zustand einer Seite verändert werden kann, ohne einen Wert zurückzuliefern. Das Register entsteht mit `python3 qa/build_reference.py` aus Kommentaren, Signaturen und Aufrufstellen. Composer-/npm-Fremdcode, Lockfile-Einträge, Binärbilder, erstellte Berichte und Build-Ausgaben sind keine eigenen Fachfunktionen.

## HTTP, Anmeldung und Framework-Einstieg


### [laravel/app/Http/Controllers/Controller.php](../../laravel/app/Http/Controllers/Controller.php)

Startet oder verbindet HTTP-/CLI-Verarbeitung innerhalb von Laravel.


### [laravel/app/Http/Controllers/CsvExportController.php](../../laravel/app/Http/Controllers/CsvExportController.php)

CSV-Export der Auswertung für Excel: Semikolon, Dezimalkomma, UTF-8 mit BOM

Direkte Projektabhängigkeiten: `App\Support\Kennzahlen`.

- [Z. 11](../../laravel/app/Http/Controllers/CsvExportController.php#L11) `__invoke(string $bereich) → Response` — Aufrufe Kennzahlen::auftraege, Kennzahlen::arbeitsplaetze, Kennzahlen::unterbrechungen, zahl, feld.
- [Z. 49](../../laravel/app/Http/Controllers/CsvExportController.php#L49) `zahl(mixed $wert, int $stellen = 0) → string` — Details im verlinkten Methodenrumpf.
- [Z. 55](../../laravel/app/Http/Controllers/CsvExportController.php#L55) `feld(mixed $wert) → string` — Felder mit Semikolon, Anführungszeichen oder Zeilenumbruch in Anführungszeichen setzen.

### [laravel/app/Http/Controllers/WerkszeugnisController.php](../../laravel/app/Http/Controllers/WerkszeugnisController.php)

Druckansicht des Werkszeugnisses mit den Prüfergebnissen aus der Checkliste (Anwendungsfall 9)

Direkte Projektabhängigkeiten: `App\Models\AuftragZertifikat`.

- [Z. 12](../../laravel/app/Http/Controllers/WerkszeugnisController.php#L12) `__invoke(AuftragZertifikat $zertifikat) → View` — SQL v_zertifikat_status, v_checkliste. Aufrufe DB::table.

### [laravel/app/Http/Middleware/PruefeRecht.php](../../laravel/app/Http/Middleware/PruefeRecht.php)

Lässt eine Seite nur zu, wenn die Rolle das Recht aus config/fa.php hat, z. B. recht:halle

- [Z. 12](../../laravel/app/Http/Middleware/PruefeRecht.php#L12) `handle(Request $request, Closure $next, string $recht) → Response` — Details im verlinkten Methodenrumpf.

### [laravel/app/Providers/AppServiceProvider.php](../../laravel/app/Providers/AppServiceProvider.php)

Startet oder verbindet HTTP-/CLI-Verarbeitung innerhalb von Laravel.

- [Z. 16](../../laravel/app/Providers/AppServiceProvider.php#L16) `register() → void` — Register any application services..
- [Z. 24](../../laravel/app/Providers/AppServiceProvider.php#L24) `boot() → void` — Bootstrap any application services.. Aufrufe configureDefaults.
- [Z. 32](../../laravel/app/Providers/AppServiceProvider.php#L32) `configureDefaults() → void` — Configure default behaviors for production-ready applications.. Aufrufe Date::use, DB::prohibitDestructiveCommands, Password::defaults, Password::min.

### [laravel/app/Providers/FortifyServiceProvider.php](../../laravel/app/Providers/FortifyServiceProvider.php)

Startet oder verbindet HTTP-/CLI-Verarbeitung innerhalb von Laravel.

Direkte Projektabhängigkeiten: `App\Models\Benutzer`.

- [Z. 19](../../laravel/app/Providers/FortifyServiceProvider.php#L19) `register() → void` — Register any application services..
- [Z. 27](../../laravel/app/Providers/FortifyServiceProvider.php#L27) `boot() → void` — Bootstrap any application services.. Aufrufe Fortify::loginView, Fortify::authenticateUsing, Benutzer::where, Fortify::username, Hash::check, configureRateLimiting.
- [Z. 48](../../laravel/app/Providers/FortifyServiceProvider.php#L48) `configureRateLimiting() → void` — Configure rate limiting.. Aufrufe RateLimiter::for, Str::transliterate, Str::lower, Fortify::username, Limit::perMinute.

### [laravel/artisan](../../laravel/artisan)

Startet oder verbindet HTTP-/CLI-Verarbeitung innerhalb von Laravel.


### [laravel/bootstrap/app.php](../../laravel/bootstrap/app.php)

Baut die Anwendung auf und registriert Routing, Middleware und Fehlerbehandlung.

Direkte Projektabhängigkeiten: `App\Http\Middleware\PruefeRecht`.


### [laravel/bootstrap/providers.php](../../laravel/bootstrap/providers.php)

Startet oder verbindet HTTP-/CLI-Verarbeitung innerhalb von Laravel.

Direkte Projektabhängigkeiten: `App\Providers\AppServiceProvider`, `App\Providers\FortifyServiceProvider`.


### [laravel/public/index.php](../../laravel/public/index.php)

Apache übergibt den HTTP-Request an Laravel und schickt die Antwort an den Browser.


### [laravel/routes/console.php](../../laravel/routes/console.php)

Registriert Artisan-Kommandos einschließlich der interaktiven Admin-Erstanlage.

Direkte Projektabhängigkeiten: `App\Models\Benutzer`.

- `command inspire`
- `command fa:admin {email}`

### [laravel/routes/web.php](../../laravel/routes/web.php)

Verbindet Webadressen mit Komponenten, Controllern und erforderlichen Rechten.

Direkte Projektabhängigkeiten: `App\Http\Controllers\CsvExportController`, `App\Http\Controllers\WerkszeugnisController`, `App\Livewire\AktiverArbeitsauftrag`, `App\Livewire\Arbeitsplaene`, `App\Livewire\Arbeitsplaetze`, `App\Livewire\Auftraege`, `App\Livewire\AuftragAnlegen`, `App\Livewire\AuftragDetail`, `App\Livewire\Auswertung`, `App\Livewire\Benutzerverwaltung`, `App\Livewire\Hallenansicht`, `App\Livewire\MeisterStartseite`, `App\Livewire\Messung`, `App\Livewire\Nachkalkulation`, `App\Livewire\Terminal`, `App\Livewire\Werkszertifikate`, `App\Livewire\Zertifikatsvorlagen`.

- `get /`
- `livewire meister` → MeisterStartseite
- `livewire werker/aktiv` → AktiverArbeitsauftrag
- `livewire werker/messung/{arbeitsgang}` → Messung
- `livewire werker` → Terminal
- `livewire halle` → Hallenansicht
- `livewire auftraege` → Auftraege
- `livewire auftraege/neu` → AuftragAnlegen
- `livewire auftraege/{auftrag}` → AuftragDetail
- `livewire zertifikate` → Werkszertifikate
- `get zertifikate/{zertifikat}` → WerkszeugnisController
- `livewire nachkalkulation` → Nachkalkulation
- `livewire auswertung` → Auswertung
- `get auswertung/{bereich}.csv` → CsvExportController
- `livewire artikel` → Arbeitsplaene
- `livewire zertifikatsvorlagen` → Zertifikatsvorlagen
- `livewire arbeitsplaetze` → Arbeitsplaetze
- `livewire benutzer` → Benutzerverwaltung

## Interaktive PHP-Seiten


### [laravel/app/Livewire/AktiverArbeitsauftrag.php](../../laravel/app/Livewire/AktiverArbeitsauftrag.php)

Eigene Seite für den laufenden oder unterbrochenen Arbeitsgang.


### [laravel/app/Livewire/Arbeitsplaene.php](../../laravel/app/Livewire/Arbeitsplaene.php)

Seite „Artikel & Arbeitspläne“ (Anwendungsfälle 1 und 2), nur für die Arbeitsvorbereitung und den Admin.

Direkte Projektabhängigkeiten: `App\Actions\Fertigung\ArbeitsgangAendern`, `App\Actions\Fertigung\SollzeitUebernehmen`, `App\Livewire\Concerns\BrauchtRecht`, `App\Models\ArbeitsplanAenderung`, `App\Models\ArbeitsplanPosition`, `App\Models\Arbeitsplatz`, `App\Models\Artikel`, `App\Models\Pruefmerkmal`, `App\Models\Zertifikatsart`.

- [Z. 106](../../laravel/app/Livewire/Arbeitsplaene.php#L106) `mount() → void` — Läuft einmal beim Öffnen der Seite. Aufrufe Artikel::orderBy, Arbeitsplatz::where, naechsteAgNummer.
- [Z. 119](../../laravel/app/Livewire/Arbeitsplaene.php#L119) `auswaehlen(string $artikelnummer) → void` — Knopf „Ansehen“ in der Artikelliste. Aufrufe resetValidation, bearbeitenAbbrechen, merkmaleSchliessen, naechsteAgNummer.
- [Z. 131](../../laravel/app/Livewire/Arbeitsplaene.php#L131) `artikelAnlegen() → void` — Formular „Neuer Artikel“. Aufrufe Artikel::create, resetErrorBag, validate, auswaehlen, reset.
- [Z. 153](../../laravel/app/Livewire/Arbeitsplaene.php#L153) `positionHinzufuegen() → void` — Formular „Arbeitsgang hinzufügen“. Aufrufe Artikel::where, Rule::unique, Rule::exists, resetErrorBag, validate, reset, naechsteAgNummer.
- [Z. 182](../../laravel/app/Livewire/Arbeitsplaene.php#L182) `positionEntfernen(int $positionId) → void` — Knopf „Entfernen“ bei einem Arbeitsgang. SQL arbeitsgang. Aufrufe DB::table, resetErrorBag, position, addError, naechsteAgNummer.
- [Z. 203](../../laravel/app/Livewire/Arbeitsplaene.php#L203) `bearbeitenBeginnen(int $positionId) → void` — Knopf „Bearbeiten“: Formular mit den bisherigen Zeiten öffnen. Aufrufe resetErrorBag, position.
- [Z. 217](../../laravel/app/Livewire/Arbeitsplaene.php#L217) `bearbeitenAbbrechen() → void` — Knopf „Abbrechen“: Formular schließen, nichts speichern. Aufrufe reset.
- [Z. 223](../../laravel/app/Livewire/Arbeitsplaene.php#L223) `aenderungSpeichern() → void` — Knopf „Änderung speichern“. Aufrufe resetErrorBag, position, validate, bearbeitenAbbrechen.
- [Z. 251](../../laravel/app/Livewire/Arbeitsplaene.php#L251) `uebernehmen(int $positionId, string $feld) → void` — Knopf „… übernehmen“ bei einem Vorschlag aus den Ist-Zeiten. Aufrufe resetErrorBag.
- [Z. 264](../../laravel/app/Livewire/Arbeitsplaene.php#L264) `merkmaleOeffnen(int $positionId) → void` — Knopf „Prüfmerkmale pflegen“: Liste und leeres Formular unter dem Arbeitsgang aufklappen. Aufrufe resetErrorBag, bearbeitenAbbrechen, position, merkmalLeeren.
- [Z. 274](../../laravel/app/Livewire/Arbeitsplaene.php#L274) `merkmalBearbeiten(int $merkmalId) → void` — Knopf „Bearbeiten“ bei einem Prüfmerkmal: Formular mit seinen Werten füllen. Aufrufe resetErrorBag, merkmal.
- [Z. 293](../../laravel/app/Livewire/Arbeitsplaene.php#L293) `merkmalSpeichern() → void` — Knopf „Prüfmerkmal hinzufügen“ oder „Änderung speichern“. Aufrufe Rule::in, resetErrorBag, position, validate, merkmal.
- [Z. 345](../../laravel/app/Livewire/Arbeitsplaene.php#L345) `merkmalLoeschen(int $merkmalId) → void` — Knopf „Löschen“ bei einem Prüfmerkmal.. Aufrufe resetErrorBag, merkmal, merkmalLeeren.
- [Z. 359](../../laravel/app/Livewire/Arbeitsplaene.php#L359) `merkmaleSchliessen() → void` — Knopf „Schließen“. Aufrufe resetErrorBag, merkmalLeeren.
- [Z. 367](../../laravel/app/Livewire/Arbeitsplaene.php#L367) `merkmalLeeren() → void` — Formular für ein neues Prüfmerkmal leeren, Vorgabe: Messwert in mm, immer prüfen. Aufrufe reset.
- [Z. 382](../../laravel/app/Livewire/Arbeitsplaene.php#L382) `position(int $positionId) → ArbeitsplanPosition` — Arbeitsgang laden, aber nur, wenn er zum gewählten Artikel gehört.. Aufrufe ArbeitsplanPosition::whereHas.
- [Z. 389](../../laravel/app/Livewire/Arbeitsplaene.php#L389) `merkmal(int $merkmalId) → Pruefmerkmal` — Prüfmerkmal laden, auch nur aus dem Arbeitsplan des gewählten Artikels. Aufrufe Pruefmerkmal::whereHas.
- [Z. 396](../../laravel/app/Livewire/Arbeitsplaene.php#L396) `naechsteAgNummer() → void` — Vorschlag für die nächste AG-Nummer: die nächste Zehnerzahl über der höchsten, z. B. 40 → 50. Aufrufe ArbeitsplanPosition::whereHas.
- [Z. 409](../../laravel/app/Livewire/Arbeitsplaene.php#L409) `render() → View` — Daten für die Seite laden. Livewire ruft render() nach jedem Klick neu auf.. SQL v_sollzeit_vorschlag. Aufrufe Artikel::with, DB::table, ArbeitsplanAenderung::with, Arbeitsplatz::where, Zertifikatsart::orderBy.

### [laravel/app/Livewire/Arbeitsplaetze.php](../../laravel/app/Livewire/Arbeitsplaetze.php)

Seite „Arbeitsplätze“ (Anwendungsfall 3): Arbeitsplätze mit Kostenstelle und Stundensatz anlegen und ändern.

Direkte Projektabhängigkeiten: `App\Livewire\Concerns\BrauchtRecht`, `App\Models\Arbeitsplatz`.

- [Z. 42](../../laravel/app/Livewire/Arbeitsplaetze.php#L42) `bearbeiten(?int $id) → void` — Knöpfe „Bearbeiten“ (mit ID) und „+ Neuer Arbeitsplatz“ (mit null):. Aufrufe Arbeitsplatz::findOrFail, resetValidation.
- [Z. 69](../../laravel/app/Livewire/Arbeitsplaetze.php#L69) `speichern() → void` — Knopf „Speichern“. Aufrufe Rule::unique, Arbeitsplatz::updateOrCreate, resetErrorBag, validate.
- [Z. 89](../../laravel/app/Livewire/Arbeitsplaetze.php#L89) `render() → View` — Aufrufe Arbeitsplatz::orderBy.

### [laravel/app/Livewire/Auftraege.php](../../laravel/app/Livewire/Auftraege.php)

Seite „Aufträge“: Übersicht aller Fertigungsaufträge (Anwendungsfall 13).

Direkte Projektabhängigkeiten: `App\Livewire\Concerns\BrauchtRecht`.

- [Z. 42](../../laravel/app/Livewire/Auftraege.php#L42) `zuruecksetzen() → void` — Knopf „Filter zurücksetzen“. Aufrufe reset.
- [Z. 47](../../laravel/app/Livewire/Auftraege.php#L47) `render() → View` — SQL v_auftragsuebersicht. Aufrufe DB::table.

### [laravel/app/Livewire/AuftragAnlegen.php](../../laravel/app/Livewire/AuftragAnlegen.php)

Seite „Auftrag anlegen“ (Anwendungsfall 4), nur für die Arbeitsvorbereitung und den Admin.

Direkte Projektabhängigkeiten: `App\Actions\Fertigung\AuftragAnlegen as AuftragAnlegenAktion`, `App\Livewire\Concerns\BrauchtRecht`, `App\Models\Artikel`, `App\Support\OrderHeaderRules`, `App\Support\Zertifikate`.

- [Z. 44](../../laravel/app/Livewire/AuftragAnlegen.php#L44) `mount() → void` — Startwerte beim Öffnen: erster Artikel, Liefertermin in zwei Wochen. Aufrufe Artikel::where.
- [Z. 54](../../laravel/app/Livewire/AuftragAnlegen.php#L54) `updatedArtikelId() → void` — Livewire ruft diese Methode automatisch auf, wenn sich $artikelId ändert (updated + Name der Eigenschaft).. Aufrufe Zertifikate::fuerArtikel.
- [Z. 70](../../laravel/app/Livewire/AuftragAnlegen.php#L70) `speichern(bool $freigeben = false) → void` — Knöpfe „Speichern“ ($freigeben = false) und „Speichern und freigeben“ ($freigeben = true). Aufrufe Rule::exists, OrderHeaderRules::validationRules, resetErrorBag, validate, zertifikatIds, redirectRoute.
- [Z. 102](../../laravel/app/Livewire/AuftragAnlegen.php#L102) `zertifikatIds() → array` — Details im verlinkten Methodenrumpf.
- [Z. 108](../../laravel/app/Livewire/AuftragAnlegen.php#L108) `render() → View` — Daten für die Seite. Läuft nach jeder Eingabe neu, deshalb ist die Vorschau immer aktuell.. Aufrufe Artikel::with, Zertifikate::fuerArtikel, zertifikatIds.

### [laravel/app/Livewire/AuftragDetail.php](../../laravel/app/Livewire/AuftragDetail.php)

Auftragsdetail: Kopfdaten, Arbeitsgänge mit Soll und Ist, Checkliste, Zertifikate und alle Buchungen.

Direkte Projektabhängigkeiten: `App\Actions\Fertigung\AuftragAendern`, `App\Actions\Fertigung\Buchungskorrektur`, `App\Actions\Fertigung\Statuswechsel`, `App\Livewire\Concerns\BrauchtRecht`, `App\Models\Benutzer`, `App\Models\Fertigungsauftrag`, `App\Models\Unterbrechung`, `App\Models\Zeitbuchung`, `App\Support\OrderHeaderRules`, `App\Support\Zertifikate`.

- [Z. 65](../../laravel/app/Livewire/AuftragDetail.php#L65) `mount(Fertigungsauftrag $auftrag) → void` — Aufrufe nachtragBeginnen.
- [Z. 76](../../laravel/app/Livewire/AuftragDetail.php#L76) `freigeben() → void` — Knopf „Freigeben“: Ab jetzt können die zugeordneten Werker die Arbeitsgänge im Terminal starten. Aufrufe resetErrorBag, pruefeRecht.
- [Z. 85](../../laravel/app/Livewire/AuftragDetail.php#L85) `stornieren() → void` — Knopf „Stornieren“: nur, solange noch niemand am Auftrag gearbeitet hat (prüft Statuswechsel). Aufrufe resetErrorBag, pruefeRecht.
- [Z. 94](../../laravel/app/Livewire/AuftragDetail.php#L94) `bearbeitenBeginnen() → void` — Knopf „Bearbeiten“: Formular mit den aktuellen Werten des Auftrags füllen. Aufrufe AuftragAendern::pruefeAenderbar, resetErrorBag, pruefeRecht.
- [Z. 116](../../laravel/app/Livewire/AuftragDetail.php#L116) `bearbeitenAbbrechen() → void` — Knopf „Abbrechen“: Formular schließen, nichts speichern. Aufrufe resetErrorBag.
- [Z. 123](../../laravel/app/Livewire/AuftragDetail.php#L123) `aenderungSpeichern() → void` — Knopf „Änderungen speichern“. Aufrufe OrderHeaderRules::validationRules, resetErrorBag, pruefeRecht, validate.
- [Z. 144](../../laravel/app/Livewire/AuftragDetail.php#L144) `zuordnen() → void` — SQL arbeitsgang_zuordnung. Aufrufe Benutzer::where, DB::table, pruefeRecht, validate, addError, reset.
- [Z. 165](../../laravel/app/Livewire/AuftragDetail.php#L165) `zuordnungEntfernen(int $arbeitsgangId, int $benutzerId) → void` — SQL arbeitsgang_zuordnung. Aufrufe DB::table, pruefeRecht, addError.
- [Z. 178](../../laravel/app/Livewire/AuftragDetail.php#L178) `korrekturBeginnen(int $buchungId) → void` — Formular mit den Werten einer Buchung füllen, die korrigiert werden soll. Aufrufe Zeitbuchung::whereIn, pruefeRecht, resetValidation.
- [Z. 194](../../laravel/app/Livewire/AuftragDetail.php#L194) `nachtragBeginnen() → void` — Aufrufe resetValidation.
- [Z. 206](../../laravel/app/Livewire/AuftragDetail.php#L206) `buchungSpeichern() → void` — Aufrufe resetErrorBag, pruefeRecht, addError, nachtragBeginnen.
- [Z. 229](../../laravel/app/Livewire/AuftragDetail.php#L229) `render() → View` — SQL v_nachkalkulation_arbeitsgang, v_checkliste, arbeitsgang_zuordnung, benutzer, arbeitsgang_notiz, arbeitsgang. Aufrufe DB::table, Zeitbuchung::with, Unterbrechung::with, Benutzer::where, Benutzer::whereIn, darf.

### [laravel/app/Livewire/Auswertung.php](../../laravel/app/Livewire/Auswertung.php)

Auswertung (Anwendungsfall 11): abgeschlossene Aufträge, Zeitabweichung je Arbeitsplatz

Direkte Projektabhängigkeiten: `App\Livewire\Concerns\BrauchtRecht`, `App\Support\Kennzahlen`.

- [Z. 20](../../laravel/app/Livewire/Auswertung.php#L20) `render() → View` — Aufrufe Kennzahlen::auftraege, Kennzahlen::arbeitsplaetze, Kennzahlen::unterbrechungen.

### [laravel/app/Livewire/Benutzerverwaltung.php](../../laravel/app/Livewire/Benutzerverwaltung.php)

Benutzerverwaltung (Anwendungsfall 12, Admin): Konten anlegen, sperren und Passwörter neu setzen

Direkte Projektabhängigkeiten: `App\Livewire\Concerns\BrauchtRecht`, `App\Models\Benutzer`.

- [Z. 36](../../laravel/app/Livewire/Benutzerverwaltung.php#L36) `anlegen() → void` — Aufrufe Rule::in, Benutzer::create, Arr::except, resetErrorBag, validate, reset.
- [Z. 56](../../laravel/app/Livewire/Benutzerverwaltung.php#L56) `aktivUmschalten(int $id) → void` — Aufrufe Benutzer::findOrFail, resetErrorBag, addError.
- [Z. 70](../../laravel/app/Livewire/Benutzerverwaltung.php#L70) `passwortSetzen() → void` — Aufrufe Benutzer::findOrFail, resetErrorBag, validate, reset.
- [Z. 82](../../laravel/app/Livewire/Benutzerverwaltung.php#L82) `render() → View` — Aufrufe Benutzer::orderByDesc.

### [laravel/app/Livewire/Concerns/BrauchtRecht.php](../../laravel/app/Livewire/Concerns/BrauchtRecht.php)

Prüft bei jeder Anfrage einer Livewire-Seite das Recht aus config/fa.php.

- [Z. 12](../../laravel/app/Livewire/Concerns/BrauchtRecht.php#L12) `bootBrauchtRecht() → void` — Aufrufe pruefeRecht.
- [Z. 18](../../laravel/app/Livewire/Concerns/BrauchtRecht.php#L18) `pruefeRecht(string $recht) → void` — Zusätzliche Rechte für einzelne Aktionen, z. B. pruefeRecht('buchung.korrigieren').
- [Z. 23](../../laravel/app/Livewire/Concerns/BrauchtRecht.php#L23) `darf(string $recht) → bool` — Details im verlinkten Methodenrumpf.

### [laravel/app/Livewire/Hallenansicht.php](../../laravel/app/Livewire/Hallenansicht.php)

Hallenansicht (Anwendungsfall 7): eine Karte je Arbeitsplatz mit Ampel für die verbrauchte Soll-Zeit,

Direkte Projektabhängigkeiten: `App\Livewire\Concerns\BrauchtRecht`, `App\Models\Unterbrechungsgrund`.

- [Z. 23](../../laravel/app/Livewire/Hallenansicht.php#L23) `render() → View` — SQL v_hallenansicht, v_arbeitsvorrat, v_meister_auftraege, v_letzte_buchungen, fertigungsauftrag. Aufrufe DB::table, Unterbrechungsgrund::pluck, handlungsbedarf.
- [Z. 59](../../laravel/app/Livewire/Hallenansicht.php#L59) `handlungsbedarf(Collection $plaetze, Collection $auftraege, Collection $geplant) → array` — Kurze Liste, wo der Meister eingreifen sollte.

### [laravel/app/Livewire/MeisterStartseite.php](../../laravel/app/Livewire/MeisterStartseite.php)

Livewire-Komponente. Liest den Seitenzustand und liefert eine Blade-Ansicht. Bedienelemente können die unten genannten Methoden auslösen.

Direkte Projektabhängigkeiten: `App\Livewire\Concerns\BrauchtRecht`.

- [Z. 16](../../laravel/app/Livewire/MeisterStartseite.php#L16) `render() → View` — SQL v_auftragsuebersicht, v_zertifikat_status. Aufrufe DB::table.

### [laravel/app/Livewire/Messung.php](../../laravel/app/Livewire/Messung.php)

Livewire-Komponente. Liest den Seitenzustand und liefert eine Blade-Ansicht. Bedienelemente können die unten genannten Methoden auslösen.

Direkte Projektabhängigkeiten: `App\Actions\Fertigung\Werkstatt`, `App\Livewire\Concerns\BrauchtRecht`.

- [Z. 26](../../laravel/app/Livewire/Messung.php#L26) `mount(int $arbeitsgang) → void` — Details im verlinkten Methodenrumpf.
- [Z. 32](../../laravel/app/Livewire/Messung.php#L32) `speichern(int $punktId, ?string $ergebnis = null) → void` — Aufrufe resetErrorBag.
- [Z. 38](../../laravel/app/Livewire/Messung.php#L38) `abschliessen() → void` — Aufrufe resetErrorBag, redirectRoute.
- [Z. 46](../../laravel/app/Livewire/Messung.php#L46) `render() → View` — Details im verlinkten Methodenrumpf.

### [laravel/app/Livewire/Nachkalkulation.php](../../laravel/app/Livewire/Nachkalkulation.php)

Nachkalkulation (Anwendungsfall 10): Soll-Ist-Vergleich je Arbeitsgang und für den ganzen Auftrag.

Direkte Projektabhängigkeiten: `App\Actions\Fertigung\Statuswechsel`, `App\Livewire\Concerns\BrauchtRecht`, `App\Models\Fertigungsauftrag`.

- [Z. 27](../../laravel/app/Livewire/Nachkalkulation.php#L27) `mount() → void` — Aufrufe auswahl.
- [Z. 34](../../laravel/app/Livewire/Nachkalkulation.php#L34) `abschliessen() → void` — Aufrufe Fertigungsauftrag::where, resetErrorBag, pruefeRecht.
- [Z. 46](../../laravel/app/Livewire/Nachkalkulation.php#L46) `auswahl() → Collection` — SQL v_nachkalkulation_auftrag. Aufrufe DB::table.
- [Z. 55](../../laravel/app/Livewire/Nachkalkulation.php#L55) `render() → View` — SQL v_nachkalkulation_arbeitsgang, v_sollzeit_vorschlag. Aufrufe DB::table, auswahl, darf.

### [laravel/app/Livewire/Terminal.php](../../laravel/app/Livewire/Terminal.php)

Werker-Terminal (Anwendungsfälle 1 bis 5): Arbeitsvorrat am Arbeitsplatz, Rüsten und Bearbeiten stempeln,

Direkte Projektabhängigkeiten: `App\Actions\Fertigung\Werkstatt`, `App\Livewire\Concerns\BrauchtRecht`, `App\Models\Arbeitsgang`, `App\Models\Arbeitsplatz`, `App\Models\Unterbrechung`, `App\Models\Unterbrechungsgrund`, `App\Models\Zeitbuchung`.

- [Z. 52](../../laravel/app/Livewire/Terminal.php#L52) `mount() → void` — Aufrufe Arbeitsplatz::where, werkstatt.
- [Z. 65](../../laravel/app/Livewire/Terminal.php#L65) `starten(int $arbeitsgangId, string $taetigkeit) → void` — Aufrufe resetErrorBag, werkstatt, redirectRoute.
- [Z. 77](../../laravel/app/Livewire/Terminal.php#L77) `wechseln(string $taetigkeit) → void` — Aufrufe resetErrorBag, werkstatt.
- [Z. 83](../../laravel/app/Livewire/Terminal.php#L83) `unterbrechen() → void` — Aufrufe resetErrorBag, werkstatt, reset.
- [Z. 90](../../laravel/app/Livewire/Terminal.php#L90) `fortsetzen() → void` — Aufrufe resetErrorBag, werkstatt.
- [Z. 96](../../laravel/app/Livewire/Terminal.php#L96) `pruefen(int $pruefpunktId, ?string $ergebnis = null) → void` — Aufrufe resetErrorBag, werkstatt.
- [Z. 108](../../laravel/app/Livewire/Terminal.php#L108) `notizSpeichern() → void` — SQL arbeitsgang_notiz. Aufrufe DB::table, resetErrorBag, validate, werkstatt, addError.
- [Z. 126](../../laravel/app/Livewire/Terminal.php#L126) `fertigMelden() → void` — Aufrufe resetErrorBag, werkstatt, redirectRoute, reset.
- [Z. 141](../../laravel/app/Livewire/Terminal.php#L141) `werkstatt() → Werkstatt` — Details im verlinkten Methodenrumpf.
- [Z. 146](../../laravel/app/Livewire/Terminal.php#L146) `render() → View` — SQL v_arbeitsgang_zeit, arbeitsgang_notiz, benutzer, v_arbeitsvorrat. Aufrufe Arbeitsgang::with, DB::table, Zeitbuchung::where, Unterbrechung::with, Arbeitsplatz::where, werkstatt.

### [laravel/app/Livewire/Werkszertifikate.php](../../laravel/app/Livewire/Werkszertifikate.php)

Werkszertifikate erstellen und freigeben (Anwendungsfall 9). Die Daten stammen aus den Checklisten

Direkte Projektabhängigkeiten: `App\Actions\Fertigung\Statuswechsel`, `App\Livewire\Concerns\BrauchtRecht`, `App\Models\AuftragZertifikat`.

- [Z. 22](../../laravel/app/Livewire/Werkszertifikate.php#L22) `freigeben(int $zertifikatId) → void` — Aufrufe AuftragZertifikat::findOrFail, resetErrorBag, pruefeRecht.
- [Z. 33](../../laravel/app/Livewire/Werkszertifikate.php#L33) `render() → View` — SQL v_zertifikat_status. Aufrufe DB::table, darf.

### [laravel/app/Livewire/Zertifikatsvorlagen.php](../../laravel/app/Livewire/Zertifikatsvorlagen.php)

Seite „Zertifikatsvorlagen“: welche Zertifikate ein Kunde bei der Auftragsanlage fordern kann.

Direkte Projektabhängigkeiten: `App\Livewire\Concerns\BrauchtRecht`, `App\Models\Zertifikatsart`, `App\Support\Zertifikate`.

- [Z. 47](../../laravel/app/Livewire/Zertifikatsvorlagen.php#L47) `bearbeiten(?int $id) → void` — Knöpfe „Bearbeiten“ (mit ID) und „+ Neues Zertifikat“ (mit null):. Aufrufe Zertifikatsart::findOrFail, Zertifikate::istNorm, pruefeRecht, resetErrorBag, formularLeeren, addError.
- [Z. 76](../../laravel/app/Livewire/Zertifikatsvorlagen.php#L76) `speichern() → void` — Knopf „Speichern“. Aufrufe Rule::unique, Rule::notIn, Zertifikatsart::findOrFail, Zertifikatsart::create, pruefeRecht, resetErrorBag, validate, formularLeeren.
- [Z. 109](../../laravel/app/Livewire/Zertifikatsvorlagen.php#L109) `loeschen(int $id) → void` — Knopf „Löschen“. Gelöscht wird nur, was niemand mehr braucht:. SQL auftrag_zertifikat, fertigungsauftrag, pruefmerkmal. Aufrufe Zertifikatsart::findOrFail, Zertifikate::istNorm, DB::table, pruefeRecht, resetErrorBag, addError, formularLeeren.
- [Z. 151](../../laravel/app/Livewire/Zertifikatsvorlagen.php#L151) `formularLeeren() → void` — Aufrufe reset.
- [Z. 156](../../laravel/app/Livewire/Zertifikatsvorlagen.php#L156) `render() → View` — SQL pruefmerkmal, arbeitsplan_position, artikel, auftrag_zertifikat. Aufrufe DB::table, Zertifikatsart::orderBy, darf.

## Fachregeln, Berechnung und Ausgabe


### [laravel/app/Actions/Fertigung/ArbeitsgangAendern.php](../../laravel/app/Actions/Fertigung/ArbeitsgangAendern.php)

Fachlicher Ablauf „Soll-Zeit eines Arbeitsgangs ändern“.

Direkte Projektabhängigkeiten: `App\Models\ArbeitsplanAenderung`, `App\Models\ArbeitsplanPosition`, `App\Models\Benutzer`.

- [Z. 26](../../laravel/app/Actions/Fertigung/ArbeitsgangAendern.php#L26) `__invoke(Benutzer $von, int $positionId, float $ruestzeit, float $stueckzeit, string $begruendung) → array` — Aufrufe Fachfehler::melden, DB::transaction, ArbeitsplanPosition::lockForUpdate, istAnders, historie.
- [Z. 65](../../laravel/app/Actions/Fertigung/ArbeitsgangAendern.php#L65) `istAnders(float $alt, float $neu) → bool` — Zwei Zeiten gelten als gleich, wenn sie sich erst ab der dritten Nachkommastelle unterscheiden.
- [Z. 71](../../laravel/app/Actions/Fertigung/ArbeitsgangAendern.php#L71) `historie(Benutzer $von, ArbeitsplanPosition $position, string $feld, float $alt, float $neu, string $begruendung) → ArbeitsplanAenderung` — Ein Eintrag in der Historie (Tabelle arbeitsplan_aenderung). Aufrufe ArbeitsplanAenderung::create.

### [laravel/app/Actions/Fertigung/AuftragAendern.php](../../laravel/app/Actions/Fertigung/AuftragAendern.php)

Fachlicher Ablauf „Auftrag bearbeiten“.

Direkte Projektabhängigkeiten: `App\Models\Fertigungsauftrag`, `App\Support\Zertifikate`.

- [Z. 25](../../laravel/app/Actions/Fertigung/AuftragAendern.php#L25) `__invoke(Fertigungsauftrag $auftrag, array $daten, array $zertifikatsarten) → void` — Aufrufe Zertifikate::pruefeFuerArtikel, DB::transaction, Checkliste::zertifikatsPunkteErneuern.
- [Z. 60](../../laravel/app/Actions/Fertigung/AuftragAendern.php#L60) `istAenderbar(Fertigungsauftrag $auftrag) → bool` — Ändern geht nur, solange der Auftrag angelegt oder freigegeben ist und niemand daran gearbeitet hat.
- [Z. 68](../../laravel/app/Actions/Fertigung/AuftragAendern.php#L68) `pruefeAenderbar(Fertigungsauftrag $auftrag) → void` — Wie istAenderbar, meldet aber einen Fehler, statt false zurückzugeben. Aufrufe Fachfehler::melden.

### [laravel/app/Actions/Fertigung/AuftragAnlegen.php](../../laravel/app/Actions/Fertigung/AuftragAnlegen.php)

Fachlicher Ablauf „Fertigungsauftrag anlegen“ (Anwendungsfall 4).

Direkte Projektabhängigkeiten: `App\Models\ArbeitsplanPosition`, `App\Models\Benutzer`, `App\Models\Fertigungsauftrag`, `App\Support\Zertifikate`.

- [Z. 31](../../laravel/app/Actions/Fertigung/AuftragAnlegen.php#L31) `__invoke(Benutzer $von, array $daten, array $zertifikatsarten = [], bool $freigeben = false) → Fertigungsauftrag` — Aufrufe ArbeitsplanPosition::where, Fachfehler::melden, Zertifikate::pruefeFuerArtikel, DB::transaction, Fertigungsauftrag::create, naechsteNummer.
- [Z. 85](../../laravel/app/Actions/Fertigung/AuftragAnlegen.php#L85) `naechsteNummer() → string` — Nächste freie Auftragsnummer: höchste vorhandene Nummer + 1, z. B. FA-1006 → FA-1007.. SQL fertigungsauftrag. Aufrufe DB::table.

### [laravel/app/Actions/Fertigung/Buchungskorrektur.php](../../laravel/app/Actions/Fertigung/Buchungskorrektur.php)

Buchungen nachtragen und korrigieren (Anwendungsfall 6, Meister).

Direkte Projektabhängigkeiten: `App\Models\Arbeitsgang`, `App\Models\Benutzer`, `App\Models\Zeitbuchung`.

- [Z. 18](../../laravel/app/Actions/Fertigung/Buchungskorrektur.php#L18) `korrigieren(Benutzer $meister, int $buchungId, string $taetigkeit, string $beginn, string $ende, string $begruendung) → Zeitbuchung` — Aufrufe DB::transaction, Zeitbuchung::with, Fachfehler::melden, Zeitbuchung::create, pruefeEingaben, pruefeAuftrag.
- [Z. 54](../../laravel/app/Actions/Fertigung/Buchungskorrektur.php#L54) `nachtragen(Benutzer $meister, int $arbeitsgangId, int $werkerId, string $taetigkeit, string $beginn, string $ende, string $begruendung) → Zeitbuchung` — Aufrufe Benutzer::whereKey, Fachfehler::melden, Arbeitsgang::with, Zeitbuchung::create, pruefeEingaben, pruefeAuftrag.
- [Z. 79](../../laravel/app/Actions/Fertigung/Buchungskorrektur.php#L79) `pruefeEingaben(string $taetigkeit, string $beginn, string $ende, string $begruendung) → array` — Aufrufe Fachfehler::melden, CarbonImmutable::parse.
- [Z. 109](../../laravel/app/Actions/Fertigung/Buchungskorrektur.php#L109) `pruefeAuftrag(Arbeitsgang $arbeitsgang) → void` — Aufrufe Fachfehler::melden.

### [laravel/app/Actions/Fertigung/Checkliste.php](../../laravel/app/Actions/Fertigung/Checkliste.php)

Checkliste eines Auftrags: die Prüfpunkte, die der Werker an den Arbeitsgängen abarbeitet.

Direkte Projektabhängigkeiten: `App\Models\Fertigungsauftrag`.

- [Z. 24](../../laravel/app/Actions/Fertigung/Checkliste.php#L24) `anlegen(Fertigungsauftrag $auftrag) → void` — Alle Prüfpunkte anlegen: die „immer“-Prüfmerkmale und die der geforderten Zertifikate.
- [Z. 33](../../laravel/app/Actions/Fertigung/Checkliste.php#L33) `zertifikatsPunkteErneuern(Fertigungsauftrag $auftrag) → void` — Nur die Prüfpunkte der Zertifikate neu aufbauen, z. B. nachdem ein Zertifikat. SQL pruefpunkt, arbeitsgang, pruefmerkmal. Aufrufe DB::table.
- [Z. 51](../../laravel/app/Actions/Fertigung/Checkliste.php#L51) `kopieren(Fertigungsauftrag $auftrag, bool $nurZertifikate) → void` — Kopiert Prüfmerkmale aus dem Arbeitsplan in die Tabelle pruefpunkt.. Aufrufe DB::insert.

### [laravel/app/Actions/Fertigung/Fachfehler.php](../../laravel/app/Actions/Fertigung/Fachfehler.php)

Verstoß gegen eine Fachregel. Livewire zeigt die Meldung wie einen Eingabefehler an.

- [Z. 10](../../laravel/app/Actions/Fertigung/Fachfehler.php#L10) `melden(string $meldung, string $feld = 'aktion') → never` — Aufrufe ValidationException::withMessages.

### [laravel/app/Actions/Fertigung/SollzeitUebernehmen.php](../../laravel/app/Actions/Fertigung/SollzeitUebernehmen.php)

Fachlicher Ablauf „Soll-Zeit-Vorschlag übernehmen“ (Anwendungsfall 2, Rückmeldung vom 01.10.2026).

Direkte Projektabhängigkeiten: `App\Models\ArbeitsplanAenderung`, `App\Models\ArbeitsplanPosition`, `App\Models\Benutzer`.

- [Z. 21](../../laravel/app/Actions/Fertigung/SollzeitUebernehmen.php#L21) `__invoke(Benutzer $von, int $positionId, string $feld) → ArbeitsplanAenderung` — SQL v_sollzeit_vorschlag. Aufrufe Fachfehler::melden, DB::table, ArbeitsplanPosition::findOrFail.

### [laravel/app/Actions/Fertigung/Statuswechsel.php](../../laravel/app/Actions/Fertigung/Statuswechsel.php)

Statuswechsel, die eine Person bewusst auslöst:

Direkte Projektabhängigkeiten: `App\Models\AuftragZertifikat`, `App\Models\Benutzer`, `App\Models\Fertigungsauftrag`.

- [Z. 19](../../laravel/app/Actions/Fertigung/Statuswechsel.php#L19) `freigeben(Benutzer $von, Fertigungsauftrag $auftrag) → void` — Arbeitsvorbereitung: Auftrag freigeben. Danach können die zugeordneten Werker die Arbeitsgänge im Terminal starten.. Aufrufe Fachfehler::melden.
- [Z. 29](../../laravel/app/Actions/Fertigung/Statuswechsel.php#L29) `stornieren(Fertigungsauftrag $auftrag) → void` — Arbeitsvorbereitung: Auftrag stornieren. Geht nur, solange noch niemand daran gearbeitet hat.. Aufrufe Fachfehler::melden.
- [Z. 40](../../laravel/app/Actions/Fertigung/Statuswechsel.php#L40) `nachkalkulationAbschliessen(Fertigungsauftrag $auftrag) → void` — Aufrufe Fachfehler::melden.
- [Z. 50](../../laravel/app/Actions/Fertigung/Statuswechsel.php#L50) `zertifikatFreigeben(Benutzer $von, AuftragZertifikat $zertifikat) → void` — Freigabe erst, wenn der Auftrag fertig ist und alle Prüfpunkte in Ordnung sind (Sicht v_zertifikat_status). SQL v_zertifikat_status. Aufrufe DB::table, Fachfehler::melden.

### [laravel/app/Actions/Fertigung/Werkstatt.php](../../laravel/app/Actions/Fertigung/Werkstatt.php)

Abläufe am Werker-Terminal (Anwendungsfälle 1 bis 5):

Direkte Projektabhängigkeiten: `App\Models\Arbeitsgang`, `App\Models\Benutzer`, `App\Models\Pruefpunkt`, `App\Models\Unterbrechung`, `App\Models\Unterbrechungsgrund`, `App\Models\Zeitbuchung`.

- [Z. 22](../../laravel/app/Actions/Fertigung/Werkstatt.php#L22) `aktuellerArbeitsgang(Benutzer $werker) → ?Arbeitsgang` — Arbeitsgang, an dem der Werker gerade arbeitet oder den er unterbrochen hat. Aufrufe Arbeitsgang::with.
- [Z. 33](../../laravel/app/Actions/Fertigung/Werkstatt.php#L33) `starten(Benutzer $werker, int $arbeitsgangId, string $taetigkeit) → void` — SQL arbeitsgang_zuordnung, v_arbeitsvorrat. Aufrufe DB::transaction, Arbeitsgang::with, Fachfehler::melden, DB::table, Arbeitsgang::where, pruefeTaetigkeit, aktuellerArbeitsgang, buchungBeginnen.
- [Z. 77](../../laravel/app/Actions/Fertigung/Werkstatt.php#L77) `taetigkeitWechseln(Benutzer $werker, string $taetigkeit) → void` — Von Rüsten auf Bearbeiten wechseln oder umgekehrt. Aufrufe DB::transaction, pruefeTaetigkeit, laufendeBuchung, buchungBeenden, buchungBeginnen.
- [Z. 94](../../laravel/app/Actions/Fertigung/Werkstatt.php#L94) `unterbrechen(Benutzer $werker, int $grundId, ?string $bemerkung = null) → void` — Die Unterbrechungszeit zählt nicht zur Ist-Zeit, sie wird nach Grund ausgewertet. Aufrufe Unterbrechungsgrund::where, Fachfehler::melden, DB::transaction, Unterbrechung::create, laufendeBuchung, buchungBeenden.
- [Z. 116](../../laravel/app/Actions/Fertigung/Werkstatt.php#L116) `fortsetzen(Benutzer $werker) → void` — Nach einer Unterbrechung mit derselben Tätigkeit weitermachen. Aufrufe DB::transaction, Unterbrechung::where, Fachfehler::melden, Arbeitsgang::findOrFail, spaetestens, buchungBeginnen.
- [Z. 137](../../laravel/app/Actions/Fertigung/Werkstatt.php#L137) `pruefen(Benutzer $werker, int $pruefpunktId, ?string $istwert = null, ?string $ergebnis = null, ?string $bemerkung = null) → void` — Ergebnis eines Prüfpunkts eintragen (Anwendungsfall 4). Bei Messwerten ergibt sich. Aufrufe Pruefpunkt::findOrFail, Fachfehler::melden, aktuellerArbeitsgang, pruefpunktSpeichern.
- [Z. 148](../../laravel/app/Actions/Fertigung/Werkstatt.php#L148) `messen(Benutzer $werker, int $arbeitsgangId, int $pruefpunktId, ?string $istwert, ?string $ergebnis, ?string $bemerkung) → void` — Aufrufe messArbeitsgang, pruefpunktSpeichern.
- [Z. 155](../../laravel/app/Actions/Fertigung/Werkstatt.php#L155) `messArbeitsgang(Benutzer $werker, int $arbeitsgangId) → Arbeitsgang` — Aufrufe Arbeitsgang::with.
- [Z. 163](../../laravel/app/Actions/Fertigung/Werkstatt.php#L163) `messenAbschliessen(Benutzer $werker, int $arbeitsgangId) → void` — Aufrufe DB::transaction, Arbeitsgang::whereKey, Fachfehler::melden.
- [Z. 181](../../laravel/app/Actions/Fertigung/Werkstatt.php#L181) `pruefpunktSpeichern(Benutzer $werker, Pruefpunkt $pruefpunkt, ?string $istwert, ?string $ergebnis, ?string $bemerkung) → void` — Aufrufe Fachfehler::melden.
- [Z. 213](../../laravel/app/Actions/Fertigung/Werkstatt.php#L213) `fertigMelden(Benutzer $werker, int $gutmenge, int $ausschuss, ?string $bemerkung = null) → void` — Arbeitsgang fertig melden. Geht erst, wenn kein Prüfpunkt mehr offen ist.. SQL pruefpunkt, arbeitsgang. Aufrufe DB::transaction, Arbeitsgang::with, DB::table, Fachfehler::melden, laufendeBuchung, buchungBeenden.
- [Z. 267](../../laravel/app/Actions/Fertigung/Werkstatt.php#L267) `laufendeBuchung(Benutzer $werker) → Zeitbuchung` — Aufrufe Zeitbuchung::with, Fachfehler::melden.
- [Z. 275](../../laravel/app/Actions/Fertigung/Werkstatt.php#L275) `buchungBeginnen(Arbeitsgang $arbeitsgang, Benutzer $werker, string $taetigkeit, CarbonInterface $beginn) → void` — Aufrufe Zeitbuchung::create.
- [Z. 288](../../laravel/app/Actions/Fertigung/Werkstatt.php#L288) `buchungBeenden(Zeitbuchung $buchung, CarbonInterface $jetzt) → CarbonInterface` — Aufrufe spaetestens.
- [Z. 297](../../laravel/app/Actions/Fertigung/Werkstatt.php#L297) `spaetestens(CarbonInterface $beginn, CarbonInterface $jetzt) → CarbonInterface` — Die Datenbank verlangt ende > beginn. Zwei Klicks in derselben Sekunde ergeben deshalb eine Sekunde Dauer..
- [Z. 304](../../laravel/app/Actions/Fertigung/Werkstatt.php#L304) `pruefeTaetigkeit(string $taetigkeit) → void` — Aufrufe Fachfehler::melden.

### [laravel/app/Support/Kennzahlen.php](../../laravel/app/Support/Kennzahlen.php)

Lesende Abfragen auf die Sichten für Auswertung und CSV-Export (Anwendungsfall 11)

- [Z. 13](../../laravel/app/Support/Kennzahlen.php#L13) `auftraege() → Collection` — SQL v_nachkalkulation_auftrag. Aufrufe DB::table.
- [Z. 22](../../laravel/app/Support/Kennzahlen.php#L22) `arbeitsplaetze() → Collection` — SQL v_zeitabweichung_arbeitsplatz. Aufrufe DB::table.
- [Z. 28](../../laravel/app/Support/Kennzahlen.php#L28) `unterbrechungen() → Collection` — SQL v_unterbrechung_auswertung. Aufrufe DB::table.

### [laravel/app/Support/OrderHeaderRules.php](../../laravel/app/Support/OrderHeaderRules.php)

Gemeinsame Eingabegrenzen für Anlage und Änderung eines Fertigungsauftrags.

- [Z. 9](../../laravel/app/Support/OrderHeaderRules.php#L9) `validationRules() → array` — Details im verlinkten Methodenrumpf.

### [laravel/app/Support/SqlSkript.php](../../laravel/app/Support/SqlSkript.php)

Führt die SQL-Skripte aus dem Ordner datenbank/ aus.

- [Z. 17](../../laravel/app/Support/SqlSkript.php#L17) `pfad(string $datei) → string` — Details im verlinkten Methodenrumpf.
- [Z. 28](../../laravel/app/Support/SqlSkript.php#L28) `inhalt(string $datei) → string` — Details im verlinkten Methodenrumpf.
- [Z. 39](../../laravel/app/Support/SqlSkript.php#L39) `ausfuehren(string $datei) → void` — Aufrufe DB::connection.
- [Z. 55](../../laravel/app/Support/SqlSkript.php#L55) `sichten(string $datei) → array` — Details im verlinkten Methodenrumpf.
- [Z. 63](../../laravel/app/Support/SqlSkript.php#L63) `tabellen(string $datei) → array` — Details im verlinkten Methodenrumpf.
- [Z. 76](../../laravel/app/Support/SqlSkript.php#L76) `anweisungen(string $skript) → array` — Zerlegt ein Skript in einzelne Anweisungen. Ein Semikolon trennt nur außerhalb.

### [laravel/app/Support/Zertifikate.php](../../laravel/app/Support/Zertifikate.php)

Regel „Für welche Artikel gilt ein Zertifikat?“

Direkte Projektabhängigkeiten: `App\Actions\Fertigung\Fachfehler`, `App\Models\Zertifikatsart`.

- [Z. 27](../../laravel/app/Support/Zertifikate.php#L27) `fuerArtikel(?int $artikelId) → Collection` — SQL pruefmerkmal, arbeitsplan_position. Aufrufe DB::table, Zertifikatsart::whereNotIn.
- [Z. 57](../../laravel/app/Support/Zertifikate.php#L57) `pruefeFuerArtikel(int $artikelId, array $zertifikatsarten) → void` — Meldet einen Fehler, wenn eines der Zertifikate nicht für den Artikel gilt.. Aufrufe Fachfehler::melden.
- [Z. 69](../../laravel/app/Support/Zertifikate.php#L69) `istNorm(Zertifikatsart $zertifikat) → bool` — Ist das ein Zertifikat nach DIN EN 10204? Die lassen sich nicht ändern oder löschen..

### [laravel/app/helpers.php](../../laravel/app/helpers.php)

Formatiert Geld, Zeiten, Datumswerte und Status für die deutsche Anzeige.

- [Z. 9](../../laravel/app/helpers.php#L9) `zahl(int|float|string|null $wert, int $stellen = 0) → string` — Details im verlinkten Methodenrumpf.
- [Z. 16](../../laravel/app/helpers.php#L16) `euro(int|float|string|null $wert) → string` — Details im verlinkten Methodenrumpf.
- [Z. 23](../../laravel/app/helpers.php#L23) `minuten(int|float|string|null $wert) → string` — Details im verlinkten Methodenrumpf.
- [Z. 31](../../laravel/app/helpers.php#L31) `prozent(int|float|string|null $wert, bool $vorzeichen = true) → string` — Abweichung mit Vorzeichen, z. B. +8,7 %.
- [Z. 42](../../laravel/app/helpers.php#L42) `zeitpunkt(CarbonInterface|string|null $wert, string $format = 'd.m.Y H:i') → string` — Aufrufe Carbon::parse.
- [Z. 53](../../laravel/app/helpers.php#L53) `datum(CarbonInterface|string|null $wert) → string` — Details im verlinkten Methodenrumpf.
- [Z. 60](../../laravel/app/helpers.php#L60) `uhrzeit(CarbonInterface|string|null $wert) → string` — Details im verlinkten Methodenrumpf.
- [Z. 68](../../laravel/app/helpers.php#L68) `status_klasse(?string $status) → string` — CSS-Klasse des Badges für einen Statuswert, Farben wie im Prototyp.
- [Z. 85](../../laravel/app/helpers.php#L85) `status_text(?string $status) → string` — Statuswerte aus der Datenbank lesbar machen, z. B. in_arbeit → in Arbeit.

## Datenmodell und Installation der Daten


### [datenbank/01_schema.sql](../../datenbank/01_schema.sql)

Legt die 14 ursprünglichen Fachrelationen mit Schlüsseln und Integritätsbedingungen an.

SQL-Objekte: `benutzer`, `arbeitsplatz`, `artikel`, `arbeitsplan_position`, `zertifikatsart`, `pruefmerkmal`, `unterbrechungsgrund`, `fertigungsauftrag`, `auftrag_zertifikat`, `arbeitsgang`, `pruefpunkt`, `zeitbuchung`, `unterbrechung`, `arbeitsplan_aenderung`.

### [datenbank/02_testdaten.sql](../../datenbank/02_testdaten.sql)

Befüllt das Fachschema mit synthetischen Beispielen und zeitbezogenen Vorgängen.

SQL-Objekte: `benutzer`, `arbeitsplatz`, `artikel`, `arbeitsplan_position`, `zertifikatsart`, `unterbrechungsgrund`, `pruefmerkmal`, `fertigungsauftrag`, `auftrag_zertifikat`, `arbeitsgang`, `pruefpunkt`, `zeitbuchung`, `unterbrechung`, `arbeitsplan_aenderung`.

### [datenbank/03_sichten.sql](../../datenbank/03_sichten.sql)

Berechnet zentrale Leseansichten auf denselben Fachdaten.

SQL-Objekte: `v_arbeitsgang_zeit`, `v_arbeitsvorrat`, `v_checkliste`, `v_hallenansicht`, `v_letzte_buchungen`, `v_auftragsuebersicht`, `v_meister_auftraege`, `v_zertifikat_status`, `v_nachkalkulation_arbeitsgang`, `v_nachkalkulation_auftrag`, `v_zeitabweichung_arbeitsplatz`, `v_unterbrechung`, `v_unterbrechung_auswertung`, `v_sollzeit_vorschlag`.

### [datenbank/04_abfragen.sql](../../datenbank/04_abfragen.sql)

Enthält eigenständig ausführbare Auswertungen und SELECT-Beispiele.


### [datenbank/05_beispielablaeufe.sql](../../datenbank/05_beispielablaeufe.sql)

Führt fachliche Schreib- und Kontrollschritte in rückrollbaren Beispielen aus.

SQL-Objekte: `fertigungsauftrag`, `auftrag_zertifikat`, `arbeitsgang`, `pruefpunkt`, `zeitbuchung`, `unterbrechung`, `arbeitsplan_aenderung`.

### [datenbank/hilfsskripte/erzeuge-testdaten.js](../../datenbank/hilfsskripte/erzeuge-testdaten.js)

Definiert Datenstruktur, Beziehungen oder einen Schritt beim Aufbau des Fachbestands.

- [Z. 17](../../datenbank/hilfsskripte/erzeuge-testdaten.js#L17) `sql(s)`
- [Z. 18](../../datenbank/hilfsskripte/erzeuge-testdaten.js#L18) `zeit(minVorher)`
- [Z. 19](../../datenbank/hilfsskripte/erzeuge-testdaten.js#L19) `tag(tage)`
- [Z. 20](../../datenbank/hilfsskripte/erzeuge-testdaten.js#L20) `text(t)`
- [Z. 59](../../datenbank/hilfsskripte/erzeuge-testdaten.js#L59) `mail(v, n)`
- [Z. 162](../../datenbank/hilfsskripte/erzeuge-testdaten.js#L162) `zahl(z)`
- [Z. 191](../../datenbank/hilfsskripte/erzeuge-testdaten.js#L191) `oder(m)`

### [laravel/app/Models/Arbeitsgang.php](../../laravel/app/Models/Arbeitsgang.php)

Arbeitsgang eines Auftrags. Soll-Zeiten und Stundensatz sind eine Kopie aus dem Arbeitsplan.

- [Z. 48](../../laravel/app/Models/Arbeitsgang.php#L48) `hasPendingWorkFor(int $workerId) → bool` — Eine laufende Buchung, Pause oder zu Ende zu führende Messung bindet diesen Werker an den Arbeitsgang.. Aufrufe zeitbuchungen, unterbrechungen.
- [Z. 58](../../laravel/app/Models/Arbeitsgang.php#L58) `casts() → array` — Details im verlinkten Methodenrumpf.
- [Z. 64](../../laravel/app/Models/Arbeitsgang.php#L64) `auftrag() → BelongsTo` — Eloquent-belongsTo zu Fertigungsauftrag. Aufrufe belongsTo.
- [Z. 70](../../laravel/app/Models/Arbeitsgang.php#L70) `arbeitsplatz() → BelongsTo` — Eloquent-belongsTo zu Arbeitsplatz. Aufrufe belongsTo.
- [Z. 76](../../laravel/app/Models/Arbeitsgang.php#L76) `zeitbuchungen() → HasMany` — Eloquent-hasMany zu Zeitbuchung. Aufrufe hasMany.
- [Z. 82](../../laravel/app/Models/Arbeitsgang.php#L82) `unterbrechungen() → HasMany` — Eloquent-hasMany zu Unterbrechung. Aufrufe hasMany.
- [Z. 88](../../laravel/app/Models/Arbeitsgang.php#L88) `pruefpunkte() → HasMany` — Eloquent-hasMany zu Pruefpunkt. Aufrufe hasMany.

### [laravel/app/Models/ArbeitsplanAenderung.php](../../laravel/app/Models/ArbeitsplanAenderung.php)

Historie der Soll-Zeiten: ein Eintrag je geänderter Rüst- oder Stückzeit,

- [Z. 32](../../laravel/app/Models/ArbeitsplanAenderung.php#L32) `casts() → array` — Details im verlinkten Methodenrumpf.
- [Z. 38](../../laravel/app/Models/ArbeitsplanAenderung.php#L38) `geaendertVon() → BelongsTo` — Eloquent-belongsTo zu Benutzer. Aufrufe belongsTo.
- [Z. 44](../../laravel/app/Models/ArbeitsplanAenderung.php#L44) `position() → BelongsTo` — Eloquent-belongsTo zu ArbeitsplanPosition. Aufrufe belongsTo.
- [Z. 50](../../laravel/app/Models/ArbeitsplanAenderung.php#L50) `feldText() → string` — Das geänderte Feld lesbar: „Rüstzeit“ oder „Stückzeit“.
- [Z. 56](../../laravel/app/Models/ArbeitsplanAenderung.php#L56) `beschreibung() → string` — Ganzer Satz für Meldungen, z. B. „Rüstzeit von 20,00 auf 24,00 min“. Aufrufe feldText.

### [laravel/app/Models/ArbeitsplanPosition.php](../../laravel/app/Models/ArbeitsplanPosition.php)

Arbeitsgang im Arbeitsplan eines Artikels mit Soll-Rüstzeit und Soll-Stückzeit

- [Z. 34](../../laravel/app/Models/ArbeitsplanPosition.php#L34) `artikel() → BelongsTo` — Eloquent-belongsTo zu Artikel. Aufrufe belongsTo.
- [Z. 40](../../laravel/app/Models/ArbeitsplanPosition.php#L40) `arbeitsplatz() → BelongsTo` — Eloquent-belongsTo zu Arbeitsplatz. Aufrufe belongsTo.
- [Z. 46](../../laravel/app/Models/ArbeitsplanPosition.php#L46) `pruefmerkmale() → HasMany` — Eloquent-hasMany zu Pruefmerkmal. Aufrufe hasMany.
- [Z. 52](../../laravel/app/Models/ArbeitsplanPosition.php#L52) `aenderungen() → HasMany` — Eloquent-hasMany zu ArbeitsplanAenderung. Aufrufe hasMany.

### [laravel/app/Models/Arbeitsplatz.php](../../laravel/app/Models/Arbeitsplatz.php)

Definiert Datenstruktur, Beziehungen oder einen Schritt beim Aufbau des Fachbestands.

- [Z. 23](../../laravel/app/Models/Arbeitsplatz.php#L23) `casts() → array` — Details im verlinkten Methodenrumpf.

### [laravel/app/Models/Artikel.php](../../laravel/app/Models/Artikel.php)

Definiert Datenstruktur, Beziehungen oder einen Schritt beim Aufbau des Fachbestands.

- [Z. 24](../../laravel/app/Models/Artikel.php#L24) `casts() → array` — Details im verlinkten Methodenrumpf.
- [Z. 30](../../laravel/app/Models/Artikel.php#L30) `positionen() → HasMany` — Eloquent-hasMany zu ArbeitsplanPosition. Aufrufe hasMany.

### [laravel/app/Models/AuftragZertifikat.php](../../laravel/app/Models/AuftragZertifikat.php)

Werkszertifikat, das der Kunde für einen Auftrag fordert

- [Z. 32](../../laravel/app/Models/AuftragZertifikat.php#L32) `casts() → array` — Details im verlinkten Methodenrumpf.
- [Z. 38](../../laravel/app/Models/AuftragZertifikat.php#L38) `auftrag() → BelongsTo` — Eloquent-belongsTo zu Fertigungsauftrag. Aufrufe belongsTo.
- [Z. 44](../../laravel/app/Models/AuftragZertifikat.php#L44) `zertifikatsart() → BelongsTo` — Eloquent-belongsTo zu Zertifikatsart. Aufrufe belongsTo.
- [Z. 50](../../laravel/app/Models/AuftragZertifikat.php#L50) `freigegebenVon() → BelongsTo` — Eloquent-belongsTo zu Benutzer. Aufrufe belongsTo.

### [laravel/app/Models/Benutzer.php](../../laravel/app/Models/Benutzer.php)

Angemeldete Person, Tabelle benutzer aus datenbank/01_schema.sql.

- [Z. 36](../../laravel/app/Models/Benutzer.php#L36) `casts() → array` — Details im verlinkten Methodenrumpf.
- [Z. 45](../../laravel/app/Models/Benutzer.php#L45) `getNameAttribute() → string` — Details im verlinkten Methodenrumpf.
- [Z. 50](../../laravel/app/Models/Benutzer.php#L50) `getRollenbezeichnungAttribute() → string` — Details im verlinkten Methodenrumpf.
- [Z. 56](../../laravel/app/Models/Benutzer.php#L56) `darf(string $recht) → bool` — Recht aus config/fa.php prüfen, z. B. darf('buchung.korrigieren').
- [Z. 62](../../laravel/app/Models/Benutzer.php#L62) `startseite() → string` — Details im verlinkten Methodenrumpf.

### [laravel/app/Models/Fertigungsauftrag.php](../../laravel/app/Models/Fertigungsauftrag.php)

Definiert Datenstruktur, Beziehungen oder einen Schritt beim Aufbau des Fachbestands.

- [Z. 43](../../laravel/app/Models/Fertigungsauftrag.php#L43) `casts() → array` — Details im verlinkten Methodenrumpf.
- [Z. 55](../../laravel/app/Models/Fertigungsauftrag.php#L55) `getRouteKeyName() → string` — In Adressen steht die Auftragsnummer, z. B. /auftraege/FA-1002.
- [Z. 61](../../laravel/app/Models/Fertigungsauftrag.php#L61) `artikel() → BelongsTo` — Eloquent-belongsTo zu Artikel. Aufrufe belongsTo.
- [Z. 67](../../laravel/app/Models/Fertigungsauftrag.php#L67) `arbeitsgaenge() → HasMany` — Eloquent-hasMany zu Arbeitsgang. Aufrufe hasMany.
- [Z. 73](../../laravel/app/Models/Fertigungsauftrag.php#L73) `zertifikate() → HasMany` — Eloquent-hasMany zu AuftragZertifikat. Aufrufe hasMany.
- [Z. 79](../../laravel/app/Models/Fertigungsauftrag.php#L79) `angelegtVon() → BelongsTo` — Eloquent-belongsTo zu Benutzer. Aufrufe belongsTo.
- [Z. 88](../../laravel/app/Models/Fertigungsauftrag.php#L88) `istBegonnen() → bool` — Hat schon jemand an dem Auftrag gearbeitet? Ja, sobald es für einen seiner. Aufrufe Zeitbuchung::whereIn, arbeitsgaenge.

### [laravel/app/Models/Pruefmerkmal.php](../../laravel/app/Models/Pruefmerkmal.php)

Vorlage für einen Prüfpunkt. Ohne Zertifikatsart wird immer geprüft.

- [Z. 36](../../laravel/app/Models/Pruefmerkmal.php#L36) `position() → BelongsTo` — Eloquent-belongsTo zu ArbeitsplanPosition. Aufrufe belongsTo.
- [Z. 42](../../laravel/app/Models/Pruefmerkmal.php#L42) `zertifikatsart() → BelongsTo` — Eloquent-belongsTo zu Zertifikatsart. Aufrufe belongsTo.

### [laravel/app/Models/Pruefpunkt.php](../../laravel/app/Models/Pruefpunkt.php)

Prüfpunkt der Checkliste eines Arbeitsgangs mit dem Ergebnis des Werkers

- [Z. 40](../../laravel/app/Models/Pruefpunkt.php#L40) `casts() → array` — Details im verlinkten Methodenrumpf.
- [Z. 46](../../laravel/app/Models/Pruefpunkt.php#L46) `arbeitsgang() → BelongsTo` — Eloquent-belongsTo zu Arbeitsgang. Aufrufe belongsTo.

### [laravel/app/Models/Unterbrechung.php](../../laravel/app/Models/Unterbrechung.php)

Unterbrechung mit Grund. Zählt nicht zur Ist-Zeit des Arbeitsgangs.

- [Z. 30](../../laravel/app/Models/Unterbrechung.php#L30) `casts() → array` — Details im verlinkten Methodenrumpf.
- [Z. 36](../../laravel/app/Models/Unterbrechung.php#L36) `grund() → BelongsTo` — Eloquent-belongsTo zu Unterbrechungsgrund. Aufrufe belongsTo.
- [Z. 42](../../laravel/app/Models/Unterbrechung.php#L42) `benutzer() → BelongsTo` — Eloquent-belongsTo zu Benutzer. Aufrufe belongsTo.

### [laravel/app/Models/Unterbrechungsgrund.php](../../laravel/app/Models/Unterbrechungsgrund.php)

Definiert Datenstruktur, Beziehungen oder einen Schritt beim Aufbau des Fachbestands.

- [Z. 21](../../laravel/app/Models/Unterbrechungsgrund.php#L21) `casts() → array` — Details im verlinkten Methodenrumpf.

### [laravel/app/Models/Zeitbuchung.php](../../laravel/app/Models/Zeitbuchung.php)

Rüsten oder Bearbeiten. ende = null heißt: läuft noch.

- [Z. 40](../../laravel/app/Models/Zeitbuchung.php#L40) `casts() → array` — Details im verlinkten Methodenrumpf.
- [Z. 46](../../laravel/app/Models/Zeitbuchung.php#L46) `arbeitsgang() → BelongsTo` — Eloquent-belongsTo zu Arbeitsgang. Aufrufe belongsTo.
- [Z. 52](../../laravel/app/Models/Zeitbuchung.php#L52) `benutzer() → BelongsTo` — Eloquent-belongsTo zu Benutzer. Aufrufe belongsTo.
- [Z. 58](../../laravel/app/Models/Zeitbuchung.php#L58) `erfasstVon() → BelongsTo` — Eloquent-belongsTo zu Benutzer. Aufrufe belongsTo.

### [laravel/app/Models/Zertifikatsart.php](../../laravel/app/Models/Zertifikatsart.php)

Werkszertifikat nach DIN EN 10204, z. B. 2.2


### [laravel/database/migrations/0001_01_01_000000_create_sessions_table.php](../../laravel/database/migrations/0001_01_01_000000_create_sessions_table.php)

Definiert Datenstruktur, Beziehungen oder einen Schritt beim Aufbau des Fachbestands.

- [Z. 11](../../laravel/database/migrations/0001_01_01_000000_create_sessions_table.php#L11) `up() → void` — SQL sessions. Aufrufe Schema::create.
- [Z. 23](../../laravel/database/migrations/0001_01_01_000000_create_sessions_table.php#L23) `down() → void` — SQL sessions. Aufrufe Schema::dropIfExists.

### [laravel/database/migrations/0001_01_01_000001_create_cache_table.php](../../laravel/database/migrations/0001_01_01_000001_create_cache_table.php)

Definiert Datenstruktur, Beziehungen oder einen Schritt beim Aufbau des Fachbestands.

- [Z. 12](../../laravel/database/migrations/0001_01_01_000001_create_cache_table.php#L12) `up() → void` — Run the migrations.. SQL cache, cache_locks. Aufrufe Schema::create.
- [Z. 30](../../laravel/database/migrations/0001_01_01_000001_create_cache_table.php#L30) `down() → void` — Reverse the migrations.. SQL cache, cache_locks. Aufrufe Schema::dropIfExists.

### [laravel/database/migrations/0001_01_01_000002_create_jobs_table.php](../../laravel/database/migrations/0001_01_01_000002_create_jobs_table.php)

Definiert Datenstruktur, Beziehungen oder einen Schritt beim Aufbau des Fachbestands.

- [Z. 12](../../laravel/database/migrations/0001_01_01_000002_create_jobs_table.php#L12) `up() → void` — Run the migrations.. SQL jobs, job_batches, failed_jobs. Aufrufe Schema::create.
- [Z. 53](../../laravel/database/migrations/0001_01_01_000002_create_jobs_table.php#L53) `down() → void` — Reverse the migrations.. SQL jobs, job_batches, failed_jobs. Aufrufe Schema::dropIfExists.

### [laravel/database/migrations/2026_10_11_000001_create_fachtabellen.php](../../laravel/database/migrations/2026_10_11_000001_create_fachtabellen.php)

Definiert Datenstruktur, Beziehungen oder einen Schritt beim Aufbau des Fachbestands.

Direkte Projektabhängigkeiten: `App\Support\SqlSkript`.

- [Z. 11](../../laravel/database/migrations/2026_10_11_000001_create_fachtabellen.php#L11) `up() → void` — Aufrufe Schema::hasTable, DB::statement, SqlSkript::ausfuehren.
- [Z. 25](../../laravel/database/migrations/2026_10_11_000001_create_fachtabellen.php#L25) `down() → void` — Aufrufe Schema::withoutForeignKeyConstraints, SqlSkript::tabellen, Schema::dropIfExists.

### [laravel/database/migrations/2026_10_11_000002_create_sichten.php](../../laravel/database/migrations/2026_10_11_000002_create_sichten.php)

Definiert Datenstruktur, Beziehungen oder einen Schritt beim Aufbau des Fachbestands.

Direkte Projektabhängigkeiten: `App\Support\SqlSkript`.

- [Z. 11](../../laravel/database/migrations/2026_10_11_000002_create_sichten.php#L11) `up() → void` — Aufrufe SqlSkript::ausfuehren.
- [Z. 16](../../laravel/database/migrations/2026_10_11_000002_create_sichten.php#L16) `down() → void` — Aufrufe SqlSkript::sichten, DB::statement.

### [laravel/database/migrations/2026_11_12_000001_create_werker_zuordnungen_und_notizen.php](../../laravel/database/migrations/2026_11_12_000001_create_werker_zuordnungen_und_notizen.php)

Definiert Datenstruktur, Beziehungen oder einen Schritt beim Aufbau des Fachbestands.

- [Z. 9](../../laravel/database/migrations/2026_11_12_000001_create_werker_zuordnungen_und_notizen.php#L9) `up() → void` — SQL arbeitsgang_zuordnung, arbeitsgang_notiz. Aufrufe Schema::create.
- [Z. 30](../../laravel/database/migrations/2026_11_12_000001_create_werker_zuordnungen_und_notizen.php#L30) `down() → void` — SQL arbeitsgang_notiz, arbeitsgang_zuordnung. Aufrufe Schema::dropIfExists.

### [laravel/database/migrations/2026_11_12_000002_add_messen_status.php](../../laravel/database/migrations/2026_11_12_000002_add_messen_status.php)

Definiert Datenstruktur, Beziehungen oder einen Schritt beim Aufbau des Fachbestands.

Direkte Projektabhängigkeiten: `App\Support\SqlSkript`.

- [Z. 9](../../laravel/database/migrations/2026_11_12_000002_add_messen_status.php#L9) `up() → void` — Aufrufe DB::statement, SqlSkript::ausfuehren.
- [Z. 16](../../laravel/database/migrations/2026_11_12_000002_add_messen_status.php#L16) `down() → void` — Details im verlinkten Methodenrumpf.

### [laravel/database/seeders/ArbeitsgangWerkerSeeder.php](../../laravel/database/seeders/ArbeitsgangWerkerSeeder.php)

Legt lokale Entwicklungskonten an und ordnet sie bestehenden offenen Arbeitsgängen zu.

Direkte Projektabhängigkeiten: `App\Models\Benutzer`.

- [Z. 13](../../laravel/database/seeders/ArbeitsgangWerkerSeeder.php#L13) `run() → void` — SQL arbeitsgang_zuordnung. Aufrufe DB::transaction, Benutzer::where, Benutzer::create, DB::table.

### [laravel/database/seeders/DatabaseSeeder.php](../../laravel/database/seeders/DatabaseSeeder.php)

Definiert Datenstruktur, Beziehungen oder einen Schritt beim Aufbau des Fachbestands.

- [Z. 9](../../laravel/database/seeders/DatabaseSeeder.php#L9) `run() → void` — Aufrufe call.

### [laravel/database/seeders/TestdatenSeeder.php](../../laravel/database/seeders/TestdatenSeeder.php)

Definiert Datenstruktur, Beziehungen oder einen Schritt beim Aufbau des Fachbestands.

Direkte Projektabhängigkeiten: `App\Support\SqlSkript`.

- [Z. 13](../../laravel/database/seeders/TestdatenSeeder.php#L13) `run() → void` — SQL benutzer. Aufrufe DB::table, SqlSkript::ausfuehren.

## Vorlagen, Texte und Darstellung


### [laravel/lang/de/auth.php](../../laravel/lang/de/auth.php)

Erzeugt sichtbare Inhalte oder Meldungen für die zugehörige Laravel-Seite.


### [laravel/lang/de/validation.php](../../laravel/lang/de/validation.php)

Erzeugt sichtbare Inhalte oder Meldungen für die zugehörige Laravel-Seite.


### [laravel/public/css/production.css](../../laravel/public/css/production.css)

Gestaltet die Laravel-Fachseiten und die Loginansicht. Die Browserprüfung lädt das Stylesheet per HTTP.


### [laravel/resources/css/app.css](../../laravel/resources/css/app.css)

Erzeugt sichtbare Inhalte oder Meldungen für die zugehörige Laravel-Seite.


### [laravel/resources/js/app.js](../../laravel/resources/js/app.js)

Frontend-Einstieg im Build. Der derzeitige Einstieg enthält keine eigene Bedienlogik.


### [laravel/resources/js/passkeys.js](../../laravel/resources/js/passkeys.js)

Registriert die optionale Passkey-Integration. Die Fortify-Funktionsliste aktiviert sie im Fachsystem nicht.


### [laravel/resources/views/layouts/production.blade.php](../../laravel/resources/views/layouts/production.blade.php)

Erzeugt sichtbare Inhalte oder Meldungen für die zugehörige Laravel-Seite.


### [laravel/resources/views/livewire/arbeitsplaene.blade.php](../../laravel/resources/views/livewire/arbeitsplaene.blade.php)

Erzeugt sichtbare Inhalte oder Meldungen für die zugehörige Laravel-Seite.


Gebundene Ereignisse und Felder: `click → methode`, `click → auswaehlen('{{ $eintrag->artikelnummer }}')`, `click → merkmaleOeffnen({{ $position->id }})`, `click → bearbeitenBeginnen({{ $position->id }})`, `click → positionEntfernen({{ $position->id }})`, `click → merkmalBearbeiten({{ $merkmal->id }})`, `click → merkmalLoeschen({{ $merkmal->id }})`, `submit → merkmalSpeichern`, `model → merkmalBezeichnung`, `model → merkmalArt`, `model → merkmalSoll`, `model → merkmalUnten`, `model → merkmalOben`, `model → merkmalEinheit`, `model → merkmalZertifikat`, `click → merkmaleSchliessen`, `submit → aenderungSpeichern`, `model → neueRuestzeit`, `model → neueStueckzeit`, `model → aenderungBegruendung`, `click → bearbeitenAbbrechen`, `click → uebernehmen({{ $vorschlag->arbeitsplan_position_id }}, 'ruestzeit')`, `click → uebernehmen({{ $vorschlag->arbeitsplan_position_id }}, 'stueckzeit')`, `submit → positionHinzufuegen`, `model → agNummer`, `model → agBezeichnung`, `model → arbeitsplatzId`, `model → ruestzeit`, `model → stueckzeit`, `submit → artikelAnlegen`, `model → artikelnummer`, `model → bezeichnung`.

### [laravel/resources/views/livewire/arbeitsplaetze.blade.php](../../laravel/resources/views/livewire/arbeitsplaetze.blade.php)

Erzeugt sichtbare Inhalte oder Meldungen für die zugehörige Laravel-Seite.


Gebundene Ereignisse und Felder: `click → bearbeiten(null)`, `click → bearbeiten({{ $platz->id }})`, `submit → speichern`, `model → nummer`, `model → bezeichnung`, `model → kostenstelle`, `model → stundensatz`, `model → aktiv`.

### [laravel/resources/views/livewire/auftraege.blade.php](../../laravel/resources/views/livewire/auftraege.blade.php)

Erzeugt sichtbare Inhalte oder Meldungen für die zugehörige Laravel-Seite.


Gebundene Ereignisse und Felder: `model → suche`, `click → $set('status', '{{ $wert }}')`, `click → zuruecksetzen`.

### [laravel/resources/views/livewire/auftrag-anlegen.blade.php](../../laravel/resources/views/livewire/auftrag-anlegen.blade.php)

Erzeugt sichtbare Inhalte oder Meldungen für die zugehörige Laravel-Seite.


Gebundene Ereignisse und Felder: `submit → speichern`, `model → artikelId`, `model → menge`, `model → liefertermin`, `model → kunde`, `model → bemerkung`, `model → zertifikate`, `click → speichern(true)`.

### [laravel/resources/views/livewire/auftrag-detail.blade.php](../../laravel/resources/views/livewire/auftrag-detail.blade.php)

Erzeugt sichtbare Inhalte oder Meldungen für die zugehörige Laravel-Seite.


Gebundene Ereignisse und Felder: `click → freigeben`, `click → bearbeitenBeginnen`, `click → stornieren`, `submit → aenderungSpeichern`, `model → menge`, `model → liefertermin`, `model → kunde`, `model → bemerkung`, `model → zertifikate`, `click → bearbeitenAbbrechen`, `click → zuordnungEntfernen({{ $ag->id }}, {{ $zuordnung->benutzer_id }})`, `submit → zuordnen`, `model → zuordnungArbeitsgang`, `model → zuordnungWerker`, `click → korrekturBeginnen({{ $buchung->id }})`, `submit → buchungSpeichern`, `model → arbeitsgangId`, `model → werkerId`, `model → taetigkeit`, `model → beginn`, `model → ende`, `model → begruendung`, `click → nachtragBeginnen`.

### [laravel/resources/views/livewire/auswertung.blade.php](../../laravel/resources/views/livewire/auswertung.blade.php)

Erzeugt sichtbare Inhalte oder Meldungen für die zugehörige Laravel-Seite.


### [laravel/resources/views/livewire/benutzerverwaltung.blade.php](../../laravel/resources/views/livewire/benutzerverwaltung.blade.php)

Erzeugt sichtbare Inhalte oder Meldungen für die zugehörige Laravel-Seite.


Gebundene Ereignisse und Felder: `click → $set('passwortFuer', {{ $person->id }})`, `click → aktivUmschalten({{ $person->id }})`, `submit → passwortSetzen`, `model → neuesPasswort`, `click → $set('passwortFuer', null)`, `submit → anlegen`, `model → vorname`, `model → nachname`, `model → personalnummer`, `model → email`, `model → rolle`, `model → passwort`.

### [laravel/resources/views/livewire/hallenansicht.blade.php](../../laravel/resources/views/livewire/hallenansicht.blade.php)

Erzeugt sichtbare Inhalte oder Meldungen für die zugehörige Laravel-Seite.


### [laravel/resources/views/livewire/meister-startseite.blade.php](../../laravel/resources/views/livewire/meister-startseite.blade.php)

Erzeugt sichtbare Inhalte oder Meldungen für die zugehörige Laravel-Seite.


### [laravel/resources/views/livewire/messung.blade.php](../../laravel/resources/views/livewire/messung.blade.php)

Erzeugt sichtbare Inhalte oder Meldungen für die zugehörige Laravel-Seite.


Gebundene Ereignisse und Felder: `model → istwert.{{ $punkt->id }}`, `model → bemerkung.{{ $punkt->id }}`, `click → speichern({{ $punkt->id }})`, `click → speichern({{ $punkt->id }}, 'in_ordnung')`, `click → speichern({{ $punkt->id }}, 'nicht_in_ordnung')`, `click → abschliessen`.

### [laravel/resources/views/livewire/nachkalkulation.blade.php](../../laravel/resources/views/livewire/nachkalkulation.blade.php)

Erzeugt sichtbare Inhalte oder Meldungen für die zugehörige Laravel-Seite.


Gebundene Ereignisse und Felder: `model → auftrag`, `click → abschliessen`.

### [laravel/resources/views/livewire/terminal.blade.php](../../laravel/resources/views/livewire/terminal.blade.php)

Erzeugt sichtbare Inhalte oder Meldungen für die zugehörige Laravel-Seite.


Gebundene Ereignisse und Felder: `model → arbeitsplatz`, `click → fortsetzen`, `click → wechseln('ruesten')`, `click → wechseln('bearbeiten')`, `submit → fertigMelden`, `model → gutmenge`, `model → ausschuss`, `model → bemerkung`, `submit → unterbrechen`, `model → grund`, `model → unterbrechungBemerkung`, `submit → notizSpeichern`, `model → notiz`, `model → istwert.{{ $punkt->id }}`, `model → pruefBemerkung.{{ $punkt->id }}`, `click → pruefen({{ $punkt->id }})`, `click → pruefen({{ $punkt->id }}, 'in_ordnung')`, `click → pruefen({{ $punkt->id }}, 'nicht_in_ordnung')`, `click → starten({{ $zeile->arbeitsgang_id }}, 'ruesten')`, `click → starten({{ $zeile->arbeitsgang_id }}, 'bearbeiten')`.

### [laravel/resources/views/livewire/werkszertifikate.blade.php](../../laravel/resources/views/livewire/werkszertifikate.blade.php)

Erzeugt sichtbare Inhalte oder Meldungen für die zugehörige Laravel-Seite.


Gebundene Ereignisse und Felder: `click → freigeben({{ $zertifikat->auftrag_zertifikat_id }})`.

### [laravel/resources/views/livewire/zertifikatsvorlagen.blade.php](../../laravel/resources/views/livewire/zertifikatsvorlagen.blade.php)

Erzeugt sichtbare Inhalte oder Meldungen für die zugehörige Laravel-Seite.


Gebundene Ereignisse und Felder: `click → bearbeiten(null)`, `click → bearbeiten({{ $zertifikat->id }})`, `click → loeschen({{ $zertifikat->id }})`, `submit → speichern`, `model → kuerzel`, `model → bezeichnung`, `model → beschreibung`.

### [laravel/resources/views/production/login.blade.php](../../laravel/resources/views/production/login.blade.php)

Erzeugt sichtbare Inhalte oder Meldungen für die zugehörige Laravel-Seite.


### [laravel/resources/views/werkszeugnis.blade.php](../../laravel/resources/views/werkszeugnis.blade.php)

Erzeugt sichtbare Inhalte oder Meldungen für die zugehörige Laravel-Seite.


## Konfiguration, Bau und Start


### [laravel/.dockerignore](../../laravel/.dockerignore)

Konfiguriert den im Dateinamen bezeichneten Laufzeitdienst oder Prüfschritt.


### [laravel/.env.example](../../laravel/.env.example)

Beschreibt die lokal zu setzenden Werte. Ein privater Schlüssel entsteht erst bei der Installation.


### [laravel/Dockerfile](../../laravel/Dockerfile)

Baut Apache mit PHP, benötigten Erweiterungen und Composer.


### [laravel/compose.test.yaml](../../laravel/compose.test.yaml)

Setzt Prüfport, Testschema, separate Datenträger und Cookie für automatisierte Tests.


### [laravel/compose.yaml](../../laravel/compose.yaml)

Verbindet Webanwendung, interne Datenbank, Werkzeuge und Entwicklungsvolumes.


### [laravel/composer.json](../../laravel/composer.json)

Konfiguriert den im Dateinamen bezeichneten Laufzeitdienst oder Prüfschritt.


### [laravel/config/app.php](../../laravel/config/app.php)

Konfiguriert den im Dateinamen bezeichneten Laufzeitdienst oder Prüfschritt.


### [laravel/config/arbeitsgang_werker.php](../../laravel/config/arbeitsgang_werker.php)

Legt die lokalen Tätigkeitskonten und ihre Zuordnung für den Seeder fest.


### [laravel/config/auth.php](../../laravel/config/auth.php)

Konfiguriert den im Dateinamen bezeichneten Laufzeitdienst oder Prüfschritt.

Direkte Projektabhängigkeiten: `App\Models\Benutzer`.


### [laravel/config/cache.php](../../laravel/config/cache.php)

Konfiguriert den im Dateinamen bezeichneten Laufzeitdienst oder Prüfschritt.


### [laravel/config/database.php](../../laravel/config/database.php)

Konfiguriert den im Dateinamen bezeichneten Laufzeitdienst oder Prüfschritt.


### [laravel/config/fa.php](../../laravel/config/fa.php)

Ordnet Rollenrechte, Statusbezeichnungen und weitere Fachkonfiguration zu.


### [laravel/config/filesystems.php](../../laravel/config/filesystems.php)

Konfiguriert den im Dateinamen bezeichneten Laufzeitdienst oder Prüfschritt.


### [laravel/config/fortify.php](../../laravel/config/fortify.php)

Konfiguriert den im Dateinamen bezeichneten Laufzeitdienst oder Prüfschritt.


### [laravel/config/logging.php](../../laravel/config/logging.php)

Konfiguriert den im Dateinamen bezeichneten Laufzeitdienst oder Prüfschritt.


### [laravel/config/mail.php](../../laravel/config/mail.php)

Konfiguriert den im Dateinamen bezeichneten Laufzeitdienst oder Prüfschritt.


### [laravel/config/queue.php](../../laravel/config/queue.php)

Konfiguriert den im Dateinamen bezeichneten Laufzeitdienst oder Prüfschritt.


### [laravel/config/services.php](../../laravel/config/services.php)

Konfiguriert den im Dateinamen bezeichneten Laufzeitdienst oder Prüfschritt.


### [laravel/config/session.php](../../laravel/config/session.php)

Konfiguriert den im Dateinamen bezeichneten Laufzeitdienst oder Prüfschritt.


### [laravel/docker/apache-laravel.conf](../../laravel/docker/apache-laravel.conf)

Konfiguriert den im Dateinamen bezeichneten Laufzeitdienst oder Prüfschritt.


### [laravel/docker/entrypoint.sh](../../laravel/docker/entrypoint.sh)

Legt beschreibbare Laravel-Verzeichnisse an und startet Apache.


### [laravel/package.json](../../laravel/package.json)

Konfiguriert den im Dateinamen bezeichneten Laufzeitdienst oder Prüfschritt.


### [laravel/phpstan.neon](../../laravel/phpstan.neon)

Konfiguriert den im Dateinamen bezeichneten Laufzeitdienst oder Prüfschritt.


### [laravel/phpunit.xml](../../laravel/phpunit.xml)

Konfiguriert den im Dateinamen bezeichneten Laufzeitdienst oder Prüfschritt.


### [laravel/pint.json](../../laravel/pint.json)

Konfiguriert den im Dateinamen bezeichneten Laufzeitdienst oder Prüfschritt.


### [laravel/public/.htaccess](../../laravel/public/.htaccess)

Leitet nicht direkt vorhandene Pfade an den Laravel-Einstieg weiter.


### [laravel/public/robots.txt](../../laravel/public/robots.txt)

Konfiguriert den im Dateinamen bezeichneten Laufzeitdienst oder Prüfschritt.


### [laravel/vite.config.js](../../laravel/vite.config.js)

Verbindet CSS/JS und Schriftressourcen mit dem Laravel-Vite-Build.


## Klickmodell und historische Abgabeansichten


### [doku/Abgabe-Uebersicht_FA-Digital.html](../../doku/Abgabe-Uebersicht_FA-Digital.html)

Browserseite „FA-Digital – Abgabe-Übersicht“. Eigenständige statische Ausgabe oder Browserlogik. Eingaben gelten im lokalen Browserkontext.


### [doku/Kurzkonzept_FA-Digital.html](../../doku/Kurzkonzept_FA-Digital.html)

Browserseite „Kurzkonzept FA-Digital“. Eigenständige statische Ausgabe oder Browserlogik. Eingaben gelten im lokalen Browserkontext.


### [doku/prozesse/auftrag.html](../../doku/prozesse/auftrag.html)

Browserseite „Ein Fertigungsauftrag wird angelegt, in der Werkstatt gebucht und nachkalkuliert.“. Eigenständige statische Ausgabe oder Browserlogik. Eingaben gelten im lokalen Browserkontext.


### [doku/prozesse/checkliste.html](../../doku/prozesse/checkliste.html)

Browserseite „Werker arbeiten im Arbeitsgang Checklisten ab und liefern die Daten für das Werkszertifikat.“. Eigenständige statische Ausgabe oder Browserlogik. Eingaben gelten im lokalen Browserkontext.


### [doku/prozesse/prozesse.js](../../doku/prozesse/prozesse.js)

Eigenständige statische Ausgabe oder Browserlogik. Eingaben gelten im lokalen Browserkontext.

- [Z. 15](../../doku/prozesse/prozesse.js#L15) `textZeilen(cx, cy, zeilen, groesse = 20)`
- [Z. 20](../../doku/prozesse/prozesse.js#L20) `kreis(cx, cy, zeilen)`
- [Z. 23](../../doku/prozesse/prozesse.js#L23) `aufgabe(x, y, zeilen)`
- [Z. 27](../../doku/prozesse/prozesse.js#L27) `raute(cx, cy, zeilen)`
- [Z. 35](../../doku/prozesse/prozesse.js#L35) `pfeil(punkte)`
- [Z. 37](../../doku/prozesse/prozesse.js#L37) `beschriftung(x, y, text, anker = "start")`
- [Z. 40](../../doku/prozesse/prozesse.js#L40) `bahn(y, name)`
- [Z. 42](../../doku/prozesse/prozesse.js#L42) `trenner(y, breite)`
- [Z. 47](../../doku/prozesse/prozesse.js#L47) `seite(breite, hoehe, titel, inhalt)`

### [doku/prozesse/verbesserung.html](../../doku/prozesse/verbesserung.html)

Browserseite „Aus Nachkalkulation und Auswertung werden Arbeitspläne und Abläufe verbessert.“. Eigenständige statische Ausgabe oder Browserlogik. Eingaben gelten im lokalen Browserkontext.


### [doku/prozesse/zurueckgestellt/stammdaten.html](../../doku/prozesse/zurueckgestellt/stammdaten.html)

Browserseite „Artikel, Arbeitspläne und Arbeitsplätze werden von der Arbeitsvorbereitung gepflegt.“. Eigenständige statische Ausgabe oder Browserlogik. Eingaben gelten im lokalen Browserkontext.


### [index.html](../../index.html)

Browserseite „FA-Digital – Prototyp und Feedback“. Eigenständige statische Ausgabe oder Browserlogik. Eingaben gelten im lokalen Browserkontext.


### [prototyp/arbeitsplaetze.html](../../prototyp/arbeitsplaetze.html)

Browserseite „Arbeitsplätze – FA-Digital“. Eigenständige statische Ausgabe oder Browserlogik. Eingaben gelten im lokalen Browserkontext.


### [prototyp/arbeitsplaetze.js](../../prototyp/arbeitsplaetze.js)

Eigenständige statische Ausgabe oder Browserlogik. Eingaben gelten im lokalen Browserkontext.

- [Z. 7](../../prototyp/arbeitsplaetze.js#L7) `arbeitsplaetzeSeite()`
- [Z. 28](../../prototyp/arbeitsplaetze.js#L28) `verwendetIn(nummer)`
- [Z. 35](../../prototyp/arbeitsplaetze.js#L35) `naechsteNummer()`
- [Z. 44](../../prototyp/arbeitsplaetze.js#L44) `ablaufFeldAnpassen()`
- [Z. 52](../../prototyp/arbeitsplaetze.js#L52) `listeZeigen()`
- [Z. 86](../../prototyp/arbeitsplaetze.js#L86) `loeschen(index)`
- [Z. 107](../../prototyp/arbeitsplaetze.js#L107) `bearbeiten(index)`

Gebundene Ereignisse und Felder: `click`, `change`, `submit`.

### [prototyp/artikel.html](../../prototyp/artikel.html)

Browserseite „Artikel & Arbeitspläne – FA-Digital“. Eigenständige statische Ausgabe oder Browserlogik. Eingaben gelten im lokalen Browserkontext.


### [prototyp/artikel.js](../../prototyp/artikel.js)

Eigenständige statische Ausgabe oder Browserlogik. Eingaben gelten im lokalen Browserkontext.

- [Z. 14](../../prototyp/artikel.js#L14) `artikelSeite()`
- [Z. 32](../../prototyp/artikel.js#L32) `listeZeigen()`
- [Z. 75](../../prototyp/artikel.js#L75) `artikelLoeschen(index)`
- [Z. 106](../../prototyp/artikel.js#L106) `merkmalText(merkmal)`
- [Z. 114](../../prototyp/artikel.js#L114) `zertifikatsMerkmale(ag)`
- [Z. 126](../../prototyp/artikel.js#L126) `merkmalEditor(schritt, index)`
- [Z. 173](../../prototyp/artikel.js#L173) `planZeigen(plan)`
- [Z. 227](../../prototyp/artikel.js#L227) `planLesen()`
- [Z. 239](../../prototyp/artikel.js#L239) `neuesMerkmalLesen()`
- [Z. 239](../../prototyp/artikel.js#L239) `wert(id)`
- [Z. 240](../../prototyp/artikel.js#L240) `zahlWert(id)`
- [Z. 268](../../prototyp/artikel.js#L268) `bearbeiten(index)`

Gebundene Ereignisse und Felder: `change`, `click`, `submit`.

### [prototyp/auftraege.html](../../prototyp/auftraege.html)

Browserseite „Aufträge – FA-Digital“. Eigenständige statische Ausgabe oder Browserlogik. Eingaben gelten im lokalen Browserkontext.


### [prototyp/auftraege.js](../../prototyp/auftraege.js)

Eigenständige statische Ausgabe oder Browserlogik. Eingaben gelten im lokalen Browserkontext.

- [Z. 9](../../prototyp/auftraege.js#L9) `auftraegeSeite()`
- [Z. 35](../../prototyp/auftraege.js#L35) `prozessZelle(auftrag)`
- [Z. 92](../../prototyp/auftraege.js#L92) `hinweisZeigen(satz)`
- [Z. 148](../../prototyp/auftraege.js#L148) `auftragsFilter(tabelle)`
- [Z. 156](../../prototyp/auftraege.js#L156) `normal(wert)`
- [Z. 161](../../prototyp/auftraege.js#L161) `zeilen()`
- [Z. 180](../../prototyp/auftraege.js#L180) `passtStatus(zeile, status)`
- [Z. 191](../../prototyp/auftraege.js#L191) `anwenden()`

Gebundene Ereignisse und Felder: `click`, `input`, `submit`.

### [prototyp/auftrag-anlegen.html](../../prototyp/auftrag-anlegen.html)

Browserseite „Auftrag anlegen – FA-Digital“. Eigenständige statische Ausgabe oder Browserlogik. Eingaben gelten im lokalen Browserkontext.


### [prototyp/auftrag-anlegen.js](../../prototyp/auftrag-anlegen.js)

Eigenständige statische Ausgabe oder Browserlogik. Eingaben gelten im lokalen Browserkontext.

- [Z. 8](../../prototyp/auftrag-anlegen.js#L8) `auftragAnlegenSeite()`
- [Z. 45](../../prototyp/auftrag-anlegen.js#L45) `gewaehlterArtikel()`
- [Z. 50](../../prototyp/auftrag-anlegen.js#L50) `menge()`
- [Z. 55](../../prototyp/auftrag-anlegen.js#L55) `gewaehlteZertifikate()`
- [Z. 63](../../prototyp/auftrag-anlegen.js#L63) `zertifikateZeigen()`
- [Z. 91](../../prototyp/auftrag-anlegen.js#L91) `vorschau()`

Gebundene Ereignisse und Felder: `change`, `input`, `submit`.

### [prototyp/auftrag-detail.html](../../prototyp/auftrag-detail.html)

Browserseite „Auftrag FA-1002 – FA-Digital“. Eigenständige statische Ausgabe oder Browserlogik. Eingaben gelten im lokalen Browserkontext.


### [prototyp/auftrag-detail.js](../../prototyp/auftrag-detail.js)

Eigenständige statische Ausgabe oder Browserlogik. Eingaben gelten im lokalen Browserkontext.

- [Z. 8](../../prototyp/auftrag-detail.js#L8) `auftragDetailSeite(nummer)`
- [Z. 23](../../prototyp/auftrag-detail.js#L23) `auftragLesen()`
- [Z. 28](../../prototyp/auftrag-detail.js#L28) `speichern(geaendert)`
- [Z. 34](../../prototyp/auftrag-detail.js#L34) `planVon(auftrag)`
- [Z. 49](../../prototyp/auftrag-detail.js#L49) `kopf(auftrag)`
- [Z. 71](../../prototyp/auftrag-detail.js#L71) `hinweise(auftrag, plan)`
- [Z. 93](../../prototyp/auftrag-detail.js#L93) `bearbeitenFormular(auftrag)`
- [Z. 124](../../prototyp/auftrag-detail.js#L124) `kopfdatenUndZertifikate(auftrag)`
- [Z. 153](../../prototyp/auftrag-detail.js#L153) `arbeitsgaenge(auftrag, plan)`
- [Z. 211](../../prototyp/auftrag-detail.js#L211) `checkliste(auftrag, plan)`
- [Z. 244](../../prototyp/auftrag-detail.js#L244) `zeigen()`

Gebundene Ereignisse und Felder: `click`, `submit`.

### [prototyp/auswertung.html](../../prototyp/auswertung.html)

Browserseite „Auswertung – FA-Digital“. Eigenständige statische Ausgabe oder Browserlogik. Eingaben gelten im lokalen Browserkontext.


### [prototyp/auswertung.js](../../prototyp/auswertung.js)

Eigenständige statische Ausgabe oder Browserlogik. Eingaben gelten im lokalen Browserkontext.

- [Z. 19](../../prototyp/auswertung.js#L19) `auswertungSeite()`
- [Z. 29](../../prototyp/auswertung.js#L29) `gewaehlteAuftraege()`
- [Z. 49](../../prototyp/auswertung.js#L49) `auftraegeZeigen(liste)`
- [Z. 99](../../prototyp/auswertung.js#L99) `arbeitsplaetzeZeigen(liste)`
- [Z. 158](../../prototyp/auswertung.js#L158) `aktualisieren()`

Gebundene Ereignisse und Felder: `change`, `submit`.

### [prototyp/benutzer.html](../../prototyp/benutzer.html)

Browserseite „Benutzer – FA-Digital“. Eigenständige statische Ausgabe oder Browserlogik. Eingaben gelten im lokalen Browserkontext.


### [prototyp/benutzer.js](../../prototyp/benutzer.js)

Eigenständige statische Ausgabe oder Browserlogik. Eingaben gelten im lokalen Browserkontext.

- [Z. 11](../../prototyp/benutzer.js#L11) `benutzerSeite()`
- [Z. 29](../../prototyp/benutzer.js#L29) `speichern()`
- [Z. 34](../../prototyp/benutzer.js#L34) `finden(persnr)`
- [Z. 39](../../prototyp/benutzer.js#L39) `meldungSetzen(satz, istFehler)`
- [Z. 48](../../prototyp/benutzer.js#L48) `tabelleZeigen()`
- [Z. 72](../../prototyp/benutzer.js#L72) `formularFuellen(persnr)`

Gebundene Ereignisse und Felder: `click`, `submit`.

### [prototyp/dashboard.html](../../prototyp/dashboard.html)

Browserseite „Hallenansicht – FA-Digital“. Eigenständige statische Ausgabe oder Browserlogik. Eingaben gelten im lokalen Browserkontext.


### [prototyp/daten.js](../../prototyp/daten.js)

Eigenständige statische Ausgabe oder Browserlogik. Eingaben gelten im lokalen Browserkontext.


### [prototyp/gemeinsam.js](../../prototyp/gemeinsam.js)

Eigenständige statische Ausgabe oder Browserlogik. Eingaben gelten im lokalen Browserkontext.

- [Z. 35](../../prototyp/gemeinsam.js#L35) `lesen(schluessel, ersatz)`
- [Z. 45](../../prototyp/gemeinsam.js#L45) `schreiben(schluessel, wert)`
- [Z. 58](../../prototyp/gemeinsam.js#L58) `kopie(wert)`
- [Z. 69](../../prototyp/gemeinsam.js#L69) `alleArtikel()`
- [Z. 73](../../prototyp/gemeinsam.js#L73) `alleZertifikate()`
- [Z. 78](../../prototyp/gemeinsam.js#L78) `arbeitsplatz(nummer)`
- [Z. 83](../../prototyp/gemeinsam.js#L83) `vorhandeneAuftraege()`
- [Z. 98](../../prototyp/gemeinsam.js#L98) `auftraegeMitArtikel(artikelnummer)`
- [Z. 104](../../prototyp/gemeinsam.js#L104) `auftraegeMitZertifikat(kuerzel)`
- [Z. 112](../../prototyp/gemeinsam.js#L112) `zertifikateFuer(artikelnummer)`
- [Z. 118](../../prototyp/gemeinsam.js#L118) `zusatzpruefungen(zertifikat, artikelnummer)`
- [Z. 127](../../prototyp/gemeinsam.js#L127) `agNummer(index)`
- [Z. 133](../../prototyp/gemeinsam.js#L133) `rangImAblauf(nummer)`
- [Z. 149](../../prototyp/gemeinsam.js#L149) `nachAblaufSortiert(plan)`
- [Z. 167](../../prototyp/gemeinsam.js#L167) `vorkalkulation(artikel, menge)`
- [Z. 196](../../prototyp/gemeinsam.js#L196) `sollZeitVon(plan, menge)`
- [Z. 206](../../prototyp/gemeinsam.js#L206) `arbeitsplanKopie(artikel)`
- [Z. 225](../../prototyp/gemeinsam.js#L225) `pruefpunkteFuer(artikelnummer, plan, geforderteKuerzel)`
- [Z. 249](../../prototyp/gemeinsam.js#L249) `runden(wert, stellen)`
- [Z. 255](../../prototyp/gemeinsam.js#L255) `abweichungProzent(soll, ist)`
- [Z. 263](../../prototyp/gemeinsam.js#L263) `ampel(soll, ist)`
- [Z. 282](../../prototyp/gemeinsam.js#L282) `nachkalkulation(auftrag)`
- [Z. 339](../../prototyp/gemeinsam.js#L339) `euro(wert)`
- [Z. 345](../../prototyp/gemeinsam.js#L345) `mitVorzeichen(wert, stellen, einheit)`
- [Z. 357](../../prototyp/gemeinsam.js#L357) `abweichungsKlasse(wert)`
- [Z. 363](../../prototyp/gemeinsam.js#L363) `csvHerunterladen(dateiname, zeilen)`
- [Z. 377](../../prototyp/gemeinsam.js#L377) `zahl(wert, stellen)`
- [Z. 382](../../prototyp/gemeinsam.js#L382) `minuten(wert)`
- [Z. 387](../../prototyp/gemeinsam.js#L387) `datumText(iso)`
- [Z. 403](../../prototyp/gemeinsam.js#L403) `heute()`
- [Z. 409](../../prototyp/gemeinsam.js#L409) `text(wert)`
- [Z. 417](../../prototyp/gemeinsam.js#L417) `meldungZeigen(element, satz, art)`
- [Z. 424](../../prototyp/gemeinsam.js#L424) `angemeldeterName()`
- [Z. 435](../../prototyp/gemeinsam.js#L435) `rechteAnwenden(bereich)`
- [Z. 449](../../prototyp/gemeinsam.js#L449) `arbeitsplatzAuswahl(gewaehlt)`
- [Z. 479](../../prototyp/gemeinsam.js#L479) `loeschKnopf(attribut, wert, verwendetIn, recht)`
- [Z. 492](../../prototyp/gemeinsam.js#L492) `loeschenBestaetigt(knopf)`

### [prototyp/index.html](../../prototyp/index.html)

Browserseite „Anmelden – FA-Digital“. Eigenständige statische Ausgabe oder Browserlogik. Eingaben gelten im lokalen Browserkontext.


### [prototyp/messung.html](../../prototyp/messung.html)

Browserseite „Messung – FA-Digital“. Eigenständige statische Ausgabe oder Browserlogik. Eingaben gelten im lokalen Browserkontext.


### [prototyp/nachkalkulation.html](../../prototyp/nachkalkulation.html)

Browserseite „Nachkalkulation – FA-Digital“. Eigenständige statische Ausgabe oder Browserlogik. Eingaben gelten im lokalen Browserkontext.


### [prototyp/nachkalkulation.js](../../prototyp/nachkalkulation.js)

Eigenständige statische Ausgabe oder Browserlogik. Eingaben gelten im lokalen Browserkontext.

- [Z. 10](../../prototyp/nachkalkulation.js#L10) `nachkalkulationSeite()`
- [Z. 22](../../prototyp/nachkalkulation.js#L22) `kopfZeigen(auftrag)`
- [Z. 31](../../prototyp/nachkalkulation.js#L31) `kachelnZeigen(r)`
- [Z. 54](../../prototyp/nachkalkulation.js#L54) `arbeitsgaengeZeigen(r)`
- [Z. 87](../../prototyp/nachkalkulation.js#L87) `zeitenZeigen(r)`
- [Z. 87](../../prototyp/nachkalkulation.js#L87) `markiert(soll, ist)`
- [Z. 99](../../prototyp/nachkalkulation.js#L99) `zeigen(nummer)`

Gebundene Ereignisse und Felder: `change`, `submit`, `click`.

### [prototyp/prototyp.js](../../prototyp/prototyp.js)

Eigenständige statische Ausgabe oder Browserlogik. Eingaben gelten im lokalen Browserkontext.

- [Z. 89](../../prototyp/prototyp.js#L89) `angemeldeteEmail()`
- [Z. 102](../../prototyp/prototyp.js#L102) `merken(email)`
- [Z. 115](../../prototyp/prototyp.js#L115) `darf(rolle, recht)`
- [Z. 120](../../prototyp/prototyp.js#L120) `seiteVon(adresse)`
- [Z. 126](../../prototyp/prototyp.js#L126) `darfSeite(rolle, seite)`
- [Z. 132](../../prototyp/prototyp.js#L132) `seiteFreigegeben()`
- [Z. 139](../../prototyp/prototyp.js#L139) `anmelden(formular)`
- [Z. 157](../../prototyp/prototyp.js#L157) `anmeldeseiteEinrichten()`
- [Z. 171](../../prototyp/prototyp.js#L171) `seiteEinrichten()`
- [Z. 254](../../prototyp/prototyp.js#L254) `fremdeLinksEntfernen(bereich)`

Gebundene Ereignisse und Felder: `click`, `submit`.

### [prototyp/style.css](../../prototyp/style.css)

Eigenständige statische Ausgabe oder Browserlogik. Eingaben gelten im lokalen Browserkontext.


### [prototyp/werker.html](../../prototyp/werker.html)

Browserseite „Werker-Terminal – FA-Digital“. Eigenständige statische Ausgabe oder Browserlogik. Eingaben gelten im lokalen Browserkontext.


### [prototyp/zertifikate.html](../../prototyp/zertifikate.html)

Browserseite „Zertifikatsvorlagen – FA-Digital“. Eigenständige statische Ausgabe oder Browserlogik. Eingaben gelten im lokalen Browserkontext.


### [prototyp/zertifikate.js](../../prototyp/zertifikate.js)

Eigenständige statische Ausgabe oder Browserlogik. Eingaben gelten im lokalen Browserkontext.

- [Z. 10](../../prototyp/zertifikate.js#L10) `zertifikateSeite()`
- [Z. 30](../../prototyp/zertifikate.js#L30) `artikelName(nummer)`
- [Z. 35](../../prototyp/zertifikate.js#L35) `listeZeigen()`
- [Z. 83](../../prototyp/zertifikate.js#L83) `gewaehlteArtikel()`
- [Z. 88](../../prototyp/zertifikate.js#L88) `artikelZeigen(gewaehlt)`
- [Z. 97](../../prototyp/zertifikate.js#L97) `agAuswahl(artikelnummer, gewaehlt)`
- [Z. 109](../../prototyp/zertifikate.js#L109) `merkmaleZeigen(merkmale)`
- [Z. 122](../../prototyp/zertifikate.js#L122) `zahlFeld(feld, wert)`
- [Z. 152](../../prototyp/zertifikate.js#L152) `merkmaleLesen()`
- [Z. 155](../../prototyp/zertifikate.js#L155) `wert(feld)`
- [Z. 156](../../prototyp/zertifikate.js#L156) `zahlWert(feld)`
- [Z. 175](../../prototyp/zertifikate.js#L175) `bearbeiten(index)`

Gebundene Ereignisse und Felder: `click`, `change`, `submit`.

## Automatisierte Prüfung und Register


### [laravel/tests/Feature/AnmeldungUndRechteTest.php](../../laravel/tests/Feature/AnmeldungUndRechteTest.php)

Prüf- oder Dokumentationswerkzeug. Methodennamen benennen die kontrollierten Verhaltensweisen.

Direkte Projektabhängigkeiten: `App\Livewire\AuftragDetail`, `App\Livewire\Benutzerverwaltung`, `App\Models\Fertigungsauftrag`.

- [Z. 20](../../laravel/tests/Feature/AnmeldungUndRechteTest.php#L20) `test_gaeste_muessen_sich_anmelden() → void` — Aufrufe get.
- [Z. 27](../../laravel/tests/Feature/AnmeldungUndRechteTest.php#L27) `test_demo_zugangsdaten_erscheinen_nur_lokal() → void` — Aufrufe get.
- [Z. 46](../../laravel/tests/Feature/AnmeldungUndRechteTest.php#L46) `startseiten() → array` — Details im verlinkten Methodenrumpf.
- [Z. 58](../../laravel/tests/Feature/AnmeldungUndRechteTest.php#L58) `test_anmeldung_fuehrt_zur_startseite_der_rolle(string $email, string $startseite) → void` — Aufrufe post, assertAuthenticated, get.
- [Z. 67](../../laravel/tests/Feature/AnmeldungUndRechteTest.php#L67) `test_falsches_passwort_und_gesperrtes_konto_kommen_nicht_hinein() → void` — Aufrufe post, assertGuest.
- [Z. 79](../../laravel/tests/Feature/AnmeldungUndRechteTest.php#L79) `rollen() → array` — Details im verlinkten Methodenrumpf.
- [Z. 92](../../laravel/tests/Feature/AnmeldungUndRechteTest.php#L92) `test_jede_rolle_sieht_nur_ihre_seiten(string $personalnummer) → void` — Aufrufe alsBenutzer, get.
- [Z. 102](../../laravel/tests/Feature/AnmeldungUndRechteTest.php#L102) `test_beispiele_fuer_die_rechte() → void` — Aufrufe alsBenutzer, get.
- [Z. 116](../../laravel/tests/Feature/AnmeldungUndRechteTest.php#L116) `test_aktionen_sind_auch_ohne_menuepunkt_geschuetzt() → void` — Klicks laufen über /livewire/update. Auch dort prüft die Seite das Recht.. Aufrufe Livewire::test, Fertigungsauftrag::where, alsBenutzer.

### [laravel/tests/Feature/ArbeitsgangWerkerSeederTest.php](../../laravel/tests/Feature/ArbeitsgangWerkerSeederTest.php)

Prüf- oder Dokumentationswerkzeug. Methodennamen benennen die kontrollierten Verhaltensweisen.

Direkte Projektabhängigkeiten: `App\Models\Benutzer`.

- [Z. 16](../../laravel/tests/Feature/ArbeitsgangWerkerSeederTest.php#L16) `test_taetigkeitskonten_und_zuordnungen_fuer_offene_arbeitsgaenge() → void` — Aufrufe Benutzer::where, Hash::check, DB::table, assertSame, assertTrue, assertDatabaseHas, assertCount.
- [Z. 39](../../laravel/tests/Feature/ArbeitsgangWerkerSeederTest.php#L39) `test_wiederholtes_ausfuehren_bewahrt_passwort_und_vorhandene_zuordnungen() → void` — SQL arbeitsgang_zuordnung. Aufrufe Benutzer::where, DB::table, Hash::check, assertNotNull, benutzer, seed, assertTrue.

### [laravel/tests/Feature/ArbeitsplanBearbeitenTest.php](../../laravel/tests/Feature/ArbeitsplanBearbeitenTest.php)

Die Arbeitsvorbereitung ändert Soll-Zeiten im Arbeitsplan von Hand, immer mit Begründung

Direkte Projektabhängigkeiten: `App\Livewire\Arbeitsplaene`, `App\Models\ArbeitsplanAenderung`, `App\Models\ArbeitsplanPosition`, `App\Models\Fertigungsauftrag`.

- [Z. 19](../../laravel/tests/Feature/ArbeitsplanBearbeitenTest.php#L19) `kanten() → ArbeitsplanPosition` — V-410 · AG 20 Kanten: Rüstzeit 20 min, Stückzeit 3 min. Aufrufe ArbeitsplanPosition::whereHas.
- [Z. 24](../../laravel/tests/Feature/ArbeitsplanBearbeitenTest.php#L24) `test_soll_zeit_aendern_landet_mit_begruendung_in_der_historie() → void` — Aufrufe Livewire::withQueryParams, ArbeitsplanAenderung::where, Fertigungsauftrag::where, alsBenutzer, kanten, assertSame, assertEquals.
- [Z. 54](../../laravel/tests/Feature/ArbeitsplanBearbeitenTest.php#L54) `test_beide_zeiten_geben_zwei_eintraege() → void` — Aufrufe Livewire::withQueryParams, ArbeitsplanAenderung::where, alsBenutzer, kanten, assertEqualsCanonicalizing, assertEquals.
- [Z. 72](../../laravel/tests/Feature/ArbeitsplanBearbeitenTest.php#L72) `test_ohne_begruendung_oder_ohne_aenderung_wird_nichts_gespeichert() → void` — Aufrufe Livewire::withQueryParams, ArbeitsplanAenderung::where, alsBenutzer, kanten, assertSame, assertEquals.
- [Z. 91](../../laravel/tests/Feature/ArbeitsplanBearbeitenTest.php#L91) `test_nur_arbeitsvorbereitung_und_admin_duerfen_aendern() → void` — Aufrufe Livewire::withQueryParams, kanten, alsBenutzer, assertEquals.

### [laravel/tests/Feature/ArbeitsvorbereitungTest.php](../../laravel/tests/Feature/ArbeitsvorbereitungTest.php)

Prüfmerkmale pflegen, Zertifikatsvorlagen je Artikel und Aufträge vor dem Start bearbeiten

Direkte Projektabhängigkeiten: `App\Livewire\Arbeitsplaene`, `App\Livewire\AuftragAnlegen`, `App\Livewire\AuftragDetail`, `App\Livewire\Zertifikatsvorlagen`, `App\Models\ArbeitsplanPosition`, `App\Models\Artikel`, `App\Models\Fertigungsauftrag`, `App\Models\Pruefmerkmal`, `App\Models\Pruefpunkt`, `App\Models\Zertifikatsart`, `App\Support\Zertifikate`.

- [Z. 25](../../laravel/tests/Feature/ArbeitsvorbereitungTest.php#L25) `position(string $artikel, int $ag) → ArbeitsplanPosition` — Aufrufe ArbeitsplanPosition::whereHas.
- [Z. 30](../../laravel/tests/Feature/ArbeitsvorbereitungTest.php#L30) `zertifikat(string $kuerzel) → Zertifikatsart` — Aufrufe Zertifikatsart::where.
- [Z. 35](../../laravel/tests/Feature/ArbeitsvorbereitungTest.php#L35) `auftrag(string $nummer) → Fertigungsauftrag` — Aufrufe Fertigungsauftrag::where.
- [Z. 40](../../laravel/tests/Feature/ArbeitsvorbereitungTest.php#L40) `test_pruefmerkmal_anlegen_aendern_loeschen() → void` — Aufrufe Livewire::withQueryParams, Pruefmerkmal::where, Pruefmerkmal::whereKey, alsBenutzer, position, assertSame, zertifikat.
- [Z. 69](../../laravel/tests/Feature/ArbeitsvorbereitungTest.php#L69) `test_neues_pruefmerkmal_kommt_bei_neuen_auftraegen_in_die_checkliste() → void` — Aufrufe Livewire::withQueryParams, Livewire::test, Pruefpunkt::whereIn, alsBenutzer, position, auftrag, assertTrue.
- [Z. 87](../../laravel/tests/Feature/ArbeitsvorbereitungTest.php#L87) `test_zertifikate_gelten_nur_fuer_passende_artikel() → void` — Aufrufe Artikel::where, Zertifikate::fuerArtikel, Livewire::test, Fertigungsauftrag::where, assertSame, alsBenutzer, zertifikat, assertFalse.
- [Z. 110](../../laravel/tests/Feature/ArbeitsvorbereitungTest.php#L110) `test_zertifikatsvorlage_anlegen_und_loeschen() → void` — Aufrufe Livewire::test, Zertifikatsart::where, alsBenutzer, assertTrue, zertifikat, assertFalse.
- [Z. 134](../../laravel/tests/Feature/ArbeitsvorbereitungTest.php#L134) `test_auftrag_vor_dem_start_bearbeiten() → void` — Aufrufe Pruefpunkt::whereIn, Livewire::test, alsBenutzer, auftrag, assertSame, zertifikat.
- [Z. 161](../../laravel/tests/Feature/ArbeitsvorbereitungTest.php#L161) `test_gestartete_auftraege_und_andere_rollen_aendern_nichts() → void` — Aufrufe Livewire::test, alsBenutzer, auftrag.

### [laravel/tests/Feature/AuftraegeFilterTest.php](../../laravel/tests/Feature/AuftraegeFilterTest.php)

Suche und Filter der Auftragsübersicht (Anwendungsfall 8)

Direkte Projektabhängigkeiten: `App\Livewire\Auftraege`.

- [Z. 16](../../laravel/tests/Feature/AuftraegeFilterTest.php#L16) `nummern(mixed $seite) → array` — Details im verlinkten Methodenrumpf.
- [Z. 21](../../laravel/tests/Feature/AuftraegeFilterTest.php#L21) `test_suche_findet_auftrag_artikel_und_kunde() → void` — Aufrufe Livewire::test, alsBenutzer, assertSame, nummern.
- [Z. 32](../../laravel/tests/Feature/AuftraegeFilterTest.php#L32) `test_status_knoepfe_und_zuruecksetzen() → void` — Aufrufe Livewire::test, alsBenutzer, assertSame, nummern.
- [Z. 46](../../laravel/tests/Feature/AuftraegeFilterTest.php#L46) `test_aktueller_prozess_je_auftrag() → void` — Nach dem Status gefiltert sieht man, an welchem Arbeitsplatz jedes Teil gerade ist. Aufrufe Livewire::test, alsBenutzer.
- [Z. 61](../../laravel/tests/Feature/AuftraegeFilterTest.php#L61) `test_filter_steht_in_der_adresse() → void` — Aufrufe Livewire::withQueryParams, alsBenutzer, assertSame, nummern.

### [laravel/tests/Feature/AuftragAnlegenTest.php](../../laravel/tests/Feature/AuftragAnlegenTest.php)

Prüf- oder Dokumentationswerkzeug. Methodennamen benennen die kontrollierten Verhaltensweisen.

Direkte Projektabhängigkeiten: `App\Livewire\AuftragAnlegen`, `App\Livewire\AuftragDetail`, `App\Models\Artikel`, `App\Models\Fertigungsauftrag`, `App\Models\Pruefpunkt`, `App\Models\Zertifikatsart`.

- [Z. 20](../../laravel/tests/Feature/AuftragAnlegenTest.php#L20) `anlegen(array $zertifikate, bool $freigeben)` — Aufrufe Livewire::test, Artikel::where.
- [Z. 32](../../laravel/tests/Feature/AuftragAnlegenTest.php#L32) `test_werkszeugnis_bringt_zusaetzliche_pruefpunkte() → void` — Rückmeldung vom 01.10.2026: Zertifikate bei der Anlage angeben, Prüfpunkte kommen zum Werker. SQL v_arbeitsgang_zeit. Aufrufe Zertifikatsart::where, Fertigungsauftrag::with, DB::table, Pruefpunkt::whereIn, alsBenutzer, anlegen, assertSame, assertEquals.
- [Z. 54](../../laravel/tests/Feature/AuftragAnlegenTest.php#L54) `test_ohne_zertifikat_nur_standardpruefungen_und_erst_angelegt() → void` — SQL v_arbeitsvorrat. Aufrufe Fertigungsauftrag::where, Pruefpunkt::whereIn, Livewire::test, DB::table, alsBenutzer, anlegen, assertSame.
- [Z. 70](../../laravel/tests/Feature/AuftragAnlegenTest.php#L70) `test_eingaben_werden_geprueft() → void` — Aufrufe Livewire::test, Fertigungsauftrag::where, alsBenutzer, assertFalse.
- [Z. 83](../../laravel/tests/Feature/AuftragAnlegenTest.php#L83) `test_stornieren_nur_vor_dem_ersten_start() → void` — Aufrufe Fertigungsauftrag::where, Livewire::test, alsBenutzer, assertSame.

### [laravel/tests/Feature/DatenmodellTest.php](../../laravel/tests/Feature/DatenmodellTest.php)

Die Migrationen bauen genau das abgegebene Datenmodell aus datenbank/ auf

Direkte Projektabhängigkeiten: `App\Support\SqlSkript`.

- [Z. 16](../../laravel/tests/Feature/DatenmodellTest.php#L16) `test_alle_tabellen_und_sichten_aus_den_sql_skripten_sind_da() → void` — Aufrufe SqlSkript::tabellen, SqlSkript::sichten, Schema::hasTable, DB::select, assertCount, assertTrue, assertEqualsCanonicalizing.
- [Z. 32](../../laravel/tests/Feature/DatenmodellTest.php#L32) `test_nachkalkulation_rechnet_wie_im_prototyp() → void` — SQL v_nachkalkulation_auftrag. Aufrufe DB::table, assertEquals, assertSame.
- [Z. 44](../../laravel/tests/Feature/DatenmodellTest.php#L44) `test_sollzeit_vorschlag_ab_zehn_prozent_abweichung() → void` — SQL v_sollzeit_vorschlag. Aufrufe DB::table, assertEquals, assertNull.

### [laravel/tests/Feature/MeisterStartseiteTest.php](../../laravel/tests/Feature/MeisterStartseiteTest.php)

Prüf- oder Dokumentationswerkzeug. Methodennamen benennen die kontrollierten Verhaltensweisen.

Direkte Projektabhängigkeiten: `App\Livewire\MeisterStartseite`, `App\Livewire\Werkszertifikate`, `App\Models\AuftragZertifikat`, `App\Models\Fertigungsauftrag`.

- [Z. 18](../../laravel/tests/Feature/MeisterStartseiteTest.php#L18) `test_meister_navigiert_ueber_drei_hauptseiten_und_behaelt_auftragsdetails() → void` — Aufrufe Livewire::test, alsBenutzer, get, assertSame, assertStringContainsString.
- [Z. 40](../../laravel/tests/Feature/MeisterStartseiteTest.php#L40) `test_ueberfaellige_offene_auftraege_aber_keine_heutigen_oder_abgeschlossenen() → void` — SQL fertigungsauftrag, v_auftragsuebersicht. Aufrufe DB::table, Livewire::test, alsBenutzer, assertSame.
- [Z. 58](../../laravel/tests/Feature/MeisterStartseiteTest.php#L58) `test_nur_freigabebereite_und_noch_nicht_freigegebene_zertifikate_erscheinen() → void` — SQL fertigungsauftrag. Aufrufe Fertigungsauftrag::where, AuftragZertifikat::where, DB::table, Livewire::test, alsBenutzer.
- [Z. 70](../../laravel/tests/Feature/MeisterStartseiteTest.php#L70) `test_leere_aufgabenliste() → void` — SQL fertigungsauftrag. Aufrufe DB::table, Fertigungsauftrag::where, AuftragZertifikat::where, Livewire::test, alsBenutzer.

### [laravel/tests/Feature/MeisterUndControllingTest.php](../../laravel/tests/Feature/MeisterUndControllingTest.php)

Anwendungsfälle 6, 9, 10 und 11 sowie die Übernahme der Soll-Zeiten

Direkte Projektabhängigkeiten: `App\Livewire\Arbeitsplaene`, `App\Livewire\AuftragDetail`, `App\Livewire\Nachkalkulation`, `App\Livewire\Werkszertifikate`, `App\Models\Arbeitsgang`, `App\Models\ArbeitsplanAenderung`, `App\Models\AuftragZertifikat`, `App\Models\Fertigungsauftrag`, `App\Models\Zeitbuchung`.

- [Z. 25](../../laravel/tests/Feature/MeisterUndControllingTest.php#L25) `auftrag(string $nummer) → Fertigungsauftrag` — Aufrufe Fertigungsauftrag::where.
- [Z. 31](../../laravel/tests/Feature/MeisterUndControllingTest.php#L31) `test_meister_korrigiert_eine_buchung_ohne_sie_zu_loeschen() → void` — Wie Ablauf 5 in datenbank/05_beispielablaeufe.sql. SQL v_arbeitsgang_zeit. Aufrufe Livewire::test, Zeitbuchung::where, DB::table, alsBenutzer, auftrag, assertTrue, assertFalse.
- [Z. 58](../../laravel/tests/Feature/MeisterUndControllingTest.php#L58) `test_meister_traegt_eine_vergessene_buchung_nach() → void` — Aufrufe Livewire::test, Zeitbuchung::where, alsBenutzer, auftrag, benutzer, assertSame.
- [Z. 80](../../laravel/tests/Feature/MeisterUndControllingTest.php#L80) `test_datenbank_lehnt_korrektur_ohne_begruendung_ab() → void` — Letzte Absicherung im Datenmodell: CHECK ck_zeitbuchung_begruendung. SQL zeitbuchung. Aufrufe DB::table, Arbeitsgang::value, expectException, benutzer.
- [Z. 91](../../laravel/tests/Feature/MeisterUndControllingTest.php#L91) `test_werkszertifikat_erst_freigeben_wenn_auftrag_fertig_und_alles_in_ordnung() → void` — Aufrufe AuftragZertifikat::where, Livewire::test, alsBenutzer, auftrag, assertSame, get.
- [Z. 112](../../laravel/tests/Feature/MeisterUndControllingTest.php#L112) `test_nachkalkulation_abschliessen_nur_durch_controlling() → void` — Aufrufe Livewire::withQueryParams, alsBenutzer, assertSame, auftrag, assertNotNull.
- [Z. 128](../../laravel/tests/Feature/MeisterUndControllingTest.php#L128) `test_abweichung_in_die_neue_kalkulation_uebernehmen() → void` — Wie Ablauf 7 in datenbank/05_beispielablaeufe.sql. SQL v_sollzeit_vorschlag, arbeitsplan_position. Aufrufe DB::table, Livewire::withQueryParams, ArbeitsplanAenderung::where, alsBenutzer, assertEquals, assertSame, auftrag.
- [Z. 148](../../laravel/tests/Feature/MeisterUndControllingTest.php#L148) `test_csv_export_fuer_excel() → void` — Aufrufe alsBenutzer, get, assertStringStartsWith, assertStringContainsString.

### [laravel/tests/Feature/OrderBoundaryTest.php](../../laravel/tests/Feature/OrderBoundaryTest.php)

Prüf- oder Dokumentationswerkzeug. Methodennamen benennen die kontrollierten Verhaltensweisen.

Direkte Projektabhängigkeiten: `App\Livewire\AuftragAnlegen`, `App\Livewire\AuftragDetail`, `App\Models\Benutzer`, `App\Models\Fertigungsauftrag`.

- [Z. 18](../../laravel/tests/Feature/OrderBoundaryTest.php#L18) `test_order_quantity_ceiling_applies_to_creation_and_editing() → void` — Aufrufe Fertigungsauftrag::count, Livewire::test, Fertigungsauftrag::orderByDesc, alsBenutzer, assertSame, assertEquals.
- [Z. 35](../../laravel/tests/Feature/OrderBoundaryTest.php#L35) `test_assignment_can_be_removed_before_work_starts() → void` — SQL arbeitsgang_zuordnung. Aufrufe Fertigungsauftrag::where, Benutzer::where, Livewire::test, DB::table, alsBenutzer, assertSame, assertDatabaseMissing.

### [laravel/tests/Feature/ProjektregressionTest.php](../../laravel/tests/Feature/ProjektregressionTest.php)

Prüf- oder Dokumentationswerkzeug. Methodennamen benennen die kontrollierten Verhaltensweisen.

Direkte Projektabhängigkeiten: `App\Livewire\Arbeitsplaene`, `App\Livewire\Arbeitsplaetze`, `App\Livewire\Benutzerverwaltung`, `App\Models\Arbeitsplatz`, `App\Models\Benutzer`, `App\Support\SqlSkript`.

- [Z. 22](../../laravel/tests/Feature/ProjektregressionTest.php#L22) `test_benutzer_anlegen_sperren_entsperren_und_passwort_wechseln() → void` — Aufrufe Str::random, Livewire::test, Benutzer::where, Hash::check, alsBenutzer, assertTrue, assertFalse.
- [Z. 42](../../laravel/tests/Feature/ProjektregressionTest.php#L42) `test_arbeitsplatz_und_artikel_mit_arbeitsgang_pflegen() → void` — SQL arbeitsplan_position. Aufrufe Livewire::test, Arbeitsplatz::where, DB::table, alsBenutzer, assertEquals, assertDatabaseMissing.
- [Z. 60](../../laravel/tests/Feature/ProjektregressionTest.php#L60) `test_export_arbeitsplaetze_und_fehlende_datensaetze() → void` — Aufrufe alsBenutzer, get, assertStringContainsString, assertMatchesRegularExpression.
- [Z. 70](../../laravel/tests/Feature/ProjektregressionTest.php#L70) `test_admin_befehl_und_kurzes_passwort() → void` — Aufrufe Str::random, artisan, assertDatabaseMissing, assertDatabaseHas.
- [Z. 81](../../laravel/tests/Feature/ProjektregressionTest.php#L81) `test_anzeige_grenzwerte_und_fehlender_sql_pfad() → void` — Aufrufe SqlSkript::inhalt, assertSame, expectException.
- [Z. 94](../../laravel/tests/Feature/ProjektregressionTest.php#L94) `test_anmeldebegrenzung_handhabt_sechsten_versuch() → void` — Aufrufe Str::random, post, postJson, assertGuest.

### [laravel/tests/Feature/ReleaseQualityTest.php](../../laravel/tests/Feature/ReleaseQualityTest.php)

Prüf- oder Dokumentationswerkzeug. Methodennamen benennen die kontrollierten Verhaltensweisen.

- [Z. 14](../../laravel/tests/Feature/ReleaseQualityTest.php#L14) `test_login_error_is_associated_with_its_field() → void` — Aufrufe from, view, assertGuest.

### [laravel/tests/Feature/TerminalTest.php](../../laravel/tests/Feature/TerminalTest.php)

Anwendungsfälle 1 bis 5 am Werker-Terminal

Direkte Projektabhängigkeiten: `App\Actions\Fertigung\AuftragAnlegen`, `App\Livewire\AktiverArbeitsauftrag`, `App\Livewire\AuftragDetail`, `App\Livewire\Hallenansicht`, `App\Livewire\Messung`, `App\Livewire\Terminal`, `App\Models\Arbeitsplatz`, `App\Models\Artikel`, `App\Models\Benutzer`, `App\Models\Fertigungsauftrag`, `App\Models\Unterbrechungsgrund`.

- [Z. 30](../../laravel/tests/Feature/TerminalTest.php#L30) `auftragAnFreienPlaetzen(int $menge = 10) → Fertigungsauftrag` — In den Testdaten sind Laser, Abkantpresse und Drehmaschine belegt. Der Testauftrag läuft deshalb. Aufrufe Artikel::create, Arbeitsplatz::where, benutzer.
- [Z. 52](../../laravel/tests/Feature/TerminalTest.php#L52) `freierWerker(string $personalnummer = '1099') → Benutzer` — Alle Werker aus den Testdaten arbeiten gerade, deshalb ein freier Werker für den Test. Aufrufe Benutzer::create.
- [Z. 60](../../laravel/tests/Feature/TerminalTest.php#L60) `test_ganzer_ablauf_vom_start_bis_zur_fertigmeldung() → void` — SQL arbeitsgang_zuordnung, v_hallenansicht, v_arbeitsgang_zeit, v_unterbrechung, v_arbeitsvorrat, v_nachkalkulation_auftrag. Aufrufe DB::table, Livewire::test, Unterbrechungsgrund::where, auftragAnFreienPlaetzen, freierWerker, actingAs, travelTo.
- [Z. 129](../../laravel/tests/Feature/TerminalTest.php#L129) `test_arbeitsvorrat_und_aktiver_auftrag_sind_getrennte_seiten() → void` — SQL arbeitsgang_zuordnung. Aufrufe DB::table, Livewire::test, auftragAnFreienPlaetzen, freierWerker, actingAs, get.
- [Z. 145](../../laravel/tests/Feature/TerminalTest.php#L145) `test_meister_sieht_nach_aktualisierung_den_taetigkeitswechsel_des_werkers() → void` — SQL arbeitsgang_zuordnung, v_hallenansicht. Aufrufe DB::table, Livewire::test, auftragAnFreienPlaetzen, freierWerker, benutzer, actingAs.
- [Z. 168](../../laravel/tests/Feature/TerminalTest.php#L168) `test_reihenfolge_und_belegung_werden_eingehalten() → void` — SQL arbeitsgang_zuordnung. Aufrufe DB::table, Livewire::test, auftragAnFreienPlaetzen, freierWerker, actingAs, zweiterAuftrag.
- [Z. 196](../../laravel/tests/Feature/TerminalTest.php#L196) `test_menge_und_checkliste_bei_der_fertigmeldung() → void` — SQL arbeitsgang_zuordnung. Aufrufe DB::table, Livewire::test, auftragAnFreienPlaetzen, freierWerker, actingAs, assertSame.
- [Z. 222](../../laravel/tests/Feature/TerminalTest.php#L222) `test_zuordnung_schuetzt_arbeitsgang_und_notizen_sind_sichtbar() → void` — Aufrufe Livewire::test, Unterbrechungsgrund::where, auftragAnFreienPlaetzen, freierWerker, actingAs, benutzer.
- [Z. 250](../../laravel/tests/Feature/TerminalTest.php#L250) `test_zertifikatsauftrag_bleibt_bis_zur_vollstaendigen_messung_offen() → void` — SQL zertifikatsart, arbeitsgang_zuordnung, v_arbeitsvorrat, v_zertifikat_status. Aufrufe DB::table, Livewire::test, auftragAnFreienPlaetzen, freierWerker, actingAs, assertSame.
- [Z. 292](../../laravel/tests/Feature/TerminalTest.php#L292) `test_zertifikatsauftrag_ohne_pruefpunkte_bleibt_offen() → void` — SQL zertifikatsart, arbeitsgang_zuordnung. Aufrufe DB::table, Livewire::test, zweiterAuftrag, freierWerker, actingAs, assertSame.
- [Z. 307](../../laravel/tests/Feature/TerminalTest.php#L307) `test_zertifikatsauftrag_wird_nach_letzter_messung_fertig_aber_nicht_automatisch_freigegeben() → void` — SQL zertifikatsart, arbeitsgang_zuordnung, v_zertifikat_status. Aufrufe DB::table, Livewire::test, zweiterAuftrag, freierWerker, actingAs, assertSame.
- [Z. 327](../../laravel/tests/Feature/TerminalTest.php#L327) `zweiterAuftrag() → Fertigungsauftrag` — Aufrufe Artikel::create, Arbeitsplatz::where, benutzer.

### [laravel/tests/TestCase.php](../../laravel/tests/TestCase.php)

Die Tests laufen gegen MariaDB (Datenbank fa_digital_test, siehe phpunit.xml), weil das Datenmodell

Direkte Projektabhängigkeiten: `App\Models\Benutzer`.

- [Z. 18](../../laravel/tests/TestCase.php#L18) `setUpTraits()` — RefreshDatabase kann Tabellen ersetzen. Vor dem Laravel-Testaufbau das tatsächliche Ziel prüfen..
- [Z. 30](../../laravel/tests/TestCase.php#L30) `benutzer(string $personalnummer) → Benutzer` — Test-Benutzer aus datenbank/02_testdaten.sql, z. B. 1002 = Lena Hoffmann (Meister). Aufrufe Benutzer::where.
- [Z. 35](../../laravel/tests/TestCase.php#L35) `alsBenutzer(string $personalnummer) → Benutzer` — Aufrufe benutzer, actingAs.

### [laravel/tests/Tools/database_examples.php](../../laravel/tests/Tools/database_examples.php)

Prüf- oder Dokumentationswerkzeug. Methodennamen benennen die kontrollierten Verhaltensweisen.

Direkte Projektabhängigkeiten: `App\Support\SqlSkript`.

- [Z. 15](../../laravel/tests/Tools/database_examples.php#L15) `inventory(PDO $pdo) → array` — Aufrufe SqlSkript::tabellen, SqlSkript::anweisungen, SqlSkript::inhalt.

### [laravel/tests/Unit/SqlKommentarTest.php](../../laravel/tests/Unit/SqlKommentarTest.php)

Prüf- oder Dokumentationswerkzeug. Methodennamen benennen die kontrollierten Verhaltensweisen.

Direkte Projektabhängigkeiten: `App\Support\SqlSkript`.

- [Z. 10](../../laravel/tests/Unit/SqlKommentarTest.php#L10) `test_blockkommentar_trennt_benachbarte_sql_woerter() → void` — Aufrufe SqlSkript::anweisungen, assertMatchesRegularExpression.

### [laravel/tests/Unit/SqlSkriptTest.php](../../laravel/tests/Unit/SqlSkriptTest.php)

Prüf- oder Dokumentationswerkzeug. Methodennamen benennen die kontrollierten Verhaltensweisen.

Direkte Projektabhängigkeiten: `App\Support\SqlSkript`.

- [Z. 10](../../laravel/tests/Unit/SqlSkriptTest.php#L10) `test_semikolon_trennt_nur_ausserhalb_von_text_und_kommentaren() → void` — Aufrufe SqlSkript::anweisungen, assertSame.
- [Z. 26](../../laravel/tests/Unit/SqlSkriptTest.php#L26) `test_zwei_bindestriche_ohne_leerzeichen_sind_kein_kommentar() → void` — Aufrufe SqlSkript::anweisungen, assertSame.

### [qa/browser_check.py](../../qa/browser_check.py)

Prüf- oder Dokumentationswerkzeug. Methodennamen benennen die kontrollierten Verhaltensweisen.

- `wait`
- `Browser`
- `__init__`
- `send`
- `js`
- `visit`
- `QuietFiles`
- `log_message`
- `examine`
- `check`
- `visit`
- `test`
- `flow`
- `workplace`
- `article`
- `certificate`
- `users`
- `worker`
- `exports`
- `pages`
- `maintenance`
- `article_features`
- `handler_errors`
- `compatibility`
- `report_csv`
- `roles`
- `invalid_login`
- `login`
- `search`
- `new_order`
- `submit_fields`
- `workplace`
- `certificate_template`
- `logout`
- `simultaneous`
- `signin`
- `print_certificate`
- `post_calculation`
- `main`

### [qa/build_reference.py](../../qa/build_reference.py)

Prüf- oder Dokumentationswerkzeug. Methodennamen benennen die kontrollierten Verhaltensweisen.

- `unique`
- `prose_before`
- `describe`
- `link`
- `method_rows`
- `build`

### [qa/check_operations.py](../../qa/check_operations.py)

Prüf- oder Dokumentationswerkzeug. Methodennamen benennen die kontrollierten Verhaltensweisen.

- `main`
- `run`
- `get`
- `db`

### [qa/export_academic.py](../../qa/export_academic.py)

Prüf- oder Dokumentationswerkzeug. Methodennamen benennen die kontrollierten Verhaltensweisen.

- `export_concept`
