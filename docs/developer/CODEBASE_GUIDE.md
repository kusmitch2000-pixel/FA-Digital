# Wie FA-Digital arbeitet

## 1. Den Einstieg finden

Zum Lesen des echten Programms in VS Code zuerst `laravel/routes/web.php` öffnen. Den Text einer Schaltfläche findet man am einfachsten über die globale Suche. In der gefundenen Blade-Vorlage steht häufig `wire:click` oder `wire:submit`. Der Name dahinter ist die Methode der zugehörigen Klasse unter `laravel/app/Livewire/`. Ein gewöhnliches Formular wie die Anmeldung postet direkt an eine Route. Der Prototyp unter `prototyp/` ist separat. Dort laufen Klicks in JavaScript, und lokale Änderungen liegen häufig im Browserspeicher.

Apache liefert `laravel/public/index.php` aus. Dieser Einstieg lädt Composers Autoloader und `bootstrap/app.php`. Die Konfiguration registriert Webrouten, die Rechte-Middleware und `/up`. Die Loginseite ist eine Blade-Vorlage. Fortify übernimmt den POST und `FortifyServiceProvider::boot()` verbindet ihn mit dem eigenen Benutzermodell. Erst nach gültigem Passwort und aktivem Konto bekommt der Benutzer eine authentisierte Sitzung. `Benutzer::startseite()` wählt das Rollenziel. `PruefeRecht::handle()` entscheidet beim direkten Seitenaufruf. Ein späterer Livewire-Aufruf prüft das Recht erneut über `BrauchtRecht::bootBrauchtRecht()`.

## 2. Einen Auftrag von der Eingabe bis zum Bildschirm verfolgen

1. Die AV öffnet `/auftraege/neu`. `Livewire/AuftragAnlegen::mount()` wählt einen aktiven Artikel und schlägt einen Termin vor. `render()` liefert die Vorschau. Die Blade-Datei `resources/views/livewire/auftrag-anlegen.blade.php` zeigt Menge, Kosten und Prüfpunkte.
2. „Speichern und freigeben“ ruft `speichern(true)` auf. Die gemeinsame Methode `OrderHeaderRules::validationRules()` prüft unter anderem die Menge zwischen 1 und 100000 und den frühesten Liefertermin. Nur bei der Anlage wird zusätzlich der aktive Artikel geprüft. Ein Feldfehler führt zur erneuten Darstellung mit Meldung.
3. `Actions/Fertigung/AuftragAnlegen::__invoke()` kontrolliert Arbeitsplan und Artikel-Zertifikat-Kombination. Die Action erstellt den Auftrag, übernimmt die Planpositionen und kopiert über `Checkliste::anlegen()` die vorgesehenen Prüfungen. Die Verarbeitung erfolgt in einer Transaktion. `naechsteNummer()` ermittelt die nächste Auftragsnummer.
4. Der PHP-Code schreibt die ursprünglichen Stundensätze und Zeiten an den Auftrag. Wird später der Stammsatz erhöht, soll der alte Auftrag nachvollziehbar bleiben. Die Kosten einer Position mit 30 Minuten Rüsten und 4 Minuten je Teil ergeben für 60 Teile 270 Minuten. Die Kosten folgen aus Minuten × Stundensatz / 60.
5. Die Weiterleitung verwendet die Auftragsnummer. `AuftragDetail` lädt die Beziehungen für die Detailseite. Im Test `AuftragAnlegenTest::test_werkszeugnis_bringt_zusaetzliche_pruefpunkte` lassen sich Ergebnis, AG-Reihenfolge und Freigabe prüfen. Der Browserfall L-ORDER führt den Klick aus.

## 3. Tätigkeiten, Zeiten und Zertifikate

`Terminal::starten()` ruft `Werkstatt::starten()` auf. Die Action prüft Zuordnung, Vorgänger und Belegung und öffnet einen Zeitbeleg. `taetigkeitWechseln()` beendet das alte Intervall und beginnt das neue; eine Unterbrechung speichert ihren Grund. Das Terminal zeigt den aktiven Auftrag separat. `notizSpeichern()` verknüpft Freitext mit Benutzer und Arbeitsgang. Eine laufende Buchung wird nicht in der Anzeige hochgezählt und dann als Wahrheit übernommen: Die Datenbank hält Beginn, Ende und Tätigkeit fest.

Bei der Fertigmeldung prüft `Werkstatt::fertigMelden()` Menge, Ausschuss und Prüfbedarf. Bei Zertifikatspflicht kann der Status „Messen“ folgen. Die Messseite bindet den Arbeitsgang, kontrolliert die Zuständigkeit und speichert über `messen()` den Punkt. `messenAbschliessen()` prüft die Vollständigkeit. Der Meister gibt das Zertifikat separat über `Werkszertifikate::freigeben()` und `Statuswechsel::zertifikatFreigeben()` frei. `WerkszeugnisController::__invoke()` liest Belege und Prüfpunkte in eine Druckvorlage. Eine gedruckte Datei im Dateisystem ist für die Freigabe nicht erforderlich.

## 4. Meister, Stammdaten und Controlling

| Nutzerhandlung | Codepfad und Entscheidung | Daten, Ausgabe und Fehler |
|---|---|---|
| Überfällige Aufträge oder freie Plätze finden | `MeisterStartseite::render`, `Hallenansicht::render`, `handlungsbedarf` | Sichten liefern Fälligkeit, Belegung und Buchungen. Die Halle aktualisiert regelmäßig. Eine leere Aufgabenliste ist ein gültiger Zustand. |
| Buchung berichtigen | `AuftragDetail::buchungSpeichern` → `Buchungskorrektur::korrigieren` oder `nachtragen` | Berechtigung und Begründung prüfen, ursprünglichen Nachweis behalten. Es wird keine alte Zeitbuchung stillschweigend entfernt. |
| Plan ändern | `Arbeitsplaene::aenderungSpeichern` → `ArbeitsgangAendern`; Vorschlag über `SollzeitUebernehmen` | Neue Vorlagenwerte und Änderungsbegründung speichern. Konten ohne Änderungsrecht erhalten eine Ablehnung. |
| Zertifikatsvorlage zuordnen | `Zertifikatsvorlagen::speichern`, `Zertifikate::fuerArtikel` | Vorlagen und Merkmale begrenzen die Auswahl. Eine ungültige Kombination verhindert die Neuanlage. |
| Auftrag suchen | `Auftraege::render`, `zuruecksetzen` | Such- und Statusfelder beeinflussen Abfrage und Adresse. Leere Trefferliste ist kein Fehler. |
| Kosten vergleichen und exportieren | `Nachkalkulation::render`, `Kennzahlen`, `CsvExportController::__invoke` | Sichten aggregieren Kosten und Mengen. Nur berechtigte Rolle schließt ab; unbekanntes CSV-Segment liefert 404. |
| Konto pflegen | `Benutzerverwaltung::anlegen`, `aktivUmschalten`, `passwortSetzen` | Eingabevalidierung, Hash im Modell, Schutz vor Eigensperre. Admin-Erstanlage ohne Seed über `routes/console.php`. |
| SQL initialisieren | Migration → `SqlSkript::ausfuehren` → PDO | Parser lässt Datenbankauswahl aus dem SQL-Skript aus. MariaDB führt die Anweisungen auf der konfigurierten Datenbank aus. Fehlende Dateien lösen eine Ausnahme aus. |

## 5. Fragen am konkreten Code beantworten

Beim Erklären einer Datei nacheinander Eingang, Berechtigung, Fachregel, Datenänderung und sichtbares Ergebnis benennen. Für „Was geschieht bei ungültiger Menge?“ bei der Blade-Schaltfläche beginnen, die beiden Formulare und `OrderHeaderRules` aufsuchen, anschließend im Test auf das ausgebliebene INSERT achten. Für „Woher kommt der gelbe Wert?“ von der Blade-Ausgabe zur Sicht `v_nachkalkulation_auftrag` und dem Rechenbeispiel FA-1001 zurückgehen. Weitere Suchbegriffe, Pfade, Methoden und Testnamen stehen in [Funktionsreferenz](FUNCTION_REFERENCE.md) und [Regressionsmatrix](../quality/REGRESSION_TEST_MATRIX.md).

**Beispiel Zuordnung entziehen.** Im Detail löst die Schaltfläche `AuftragDetail::zuordnungEntfernen` aus. Die Seite prüft das Zuordnungsrecht und wählt den Arbeitsgang ausschließlich unter dem geöffneten Auftrag. `Arbeitsgang::hasPendingWorkFor` fragt laufende Buchungen, Unterbrechungen und ausstehende Messarbeit für diesen Werker ab. Bei einer offenen Verpflichtung erscheint eine Feldmeldung. Andernfalls löscht die Komponente nur die Zeile dieses Werker-Arbeitsgang-Paars. Zeitbelege und Auftrag bleiben erhalten. Die erfolgreiche Rücknahme und doppelte Zuordnung sind in `OrderBoundaryTest` nachvollziehbar.

## Drei weitere kurze Lesepfade

- **Arbeitsplatz pflegen.** In der View arbeitsplaetze bindet das Feld stundensatz an eine Livewire-Eigenschaft. Arbeitsplaetze::speichern prüft numerische Grenzen und die Eindeutigkeit der Nummer. updateOrCreate legt einen neuen Platz an oder ändert den ausgewählten. Ein erneuter Seitenaufruf fragt die Plätze nach Nummer sortiert ab. L-WORKPLACE prüft Speichern und Wiederlesen im Browser.
- **Normzertifikat und eigene Vorlage.** Zertifikatsvorlagen::speichern prüft die Eingabe, die Seite zeigt die neue Vorlage nach erneutem Laden. Zertifikate::istNorm schützt die eingebauten Kennzeichen. Zertifikate::fuerArtikel berücksichtigt eine eigene Vorlage je nach zugeordneten Prüfmerkmalen. F013 prüft die Fachregel und L-CERT-TEMPLATE den ganzen Formularweg.
- **CSV öffnen.** Die Route auswertung.export prüft das Recht für Auswertung. CsvExportController::__invoke wählt anhand des Bereichs genau einen Bericht. Kennzahlen liest dessen SQL-Sicht. Der Controller versieht Werte mit deutschem Zahlenformat und nötigen CSV-Anführungszeichen. Die HTTP-Antwort nennt den Dateinamen. Ein unbekannter Bereich endet mit 404. Ein Werker hat kein Recht auf den Bericht.
