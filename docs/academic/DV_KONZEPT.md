# DV-Konzept · Vom Auftrag zur Nachkalkulation

**Zweck.** Dieselben Daten müssen an drei Stellen zusammenpassen. Die AV plant Arbeit, die Werkstatt meldet Istwerte, der Meister entscheidet über Zertifikate. Die lokale Webanwendung hat deshalb eine gemeinsame MariaDB pro Installation. Der statische HTML-Prototyp dient zur Ansicht. Jede Browserinstallation verwaltet dort ihre eigenen Beispieldaten.

## Systemgrenze und Laufzeit

```mermaid
flowchart LR
    Team[AV · Werker · Meister · Controlling · Admin] --> Browser
    Browser -->|HTTP über Loopback| Apache
    Apache -->|public/index.php| Laravel
    Laravel -->|Blade und Livewire| Browser
    Laravel -->|Eloquent oder Query Builder| DB[(MariaDB)]
    DB --> Volume[(lokales Datenvolume)]
    Node[Node · Vite · Tailwind] -->|Build nach public/build| Apache
    Git[Git und Lockfiles] -->|Quellstand| Laravel
    Browser -->|separater Einstieg| Proto[HTML-Prototyp mit localStorage]
```

PHP 8.4 benötigt im Image u. a. PDO MySQL, mbstring, intl und zip. Das Projekt verwendet Laravel 13, Livewire 4, Fortify, Composer 2 und MariaDB 11.8. Node 22 erzeugt die Frontend-Dateien. Die aufgelösten PHP- und JS-Versionen stehen in den beiden Lockfiles. Die ermittelten Laufzeitversionen stehen im Prüfbericht. Docker wartet auf den Healthcheck der Datenbank. Das interne Ziel lautet `db:3306`, der HTTP-Port auf dem Host standardmäßig 18330. Es gibt keinen fachlichen Hintergrunddienst. Konfigurierte Treiber und vorbereitete Jobtabellen stellen allein keinen laufenden Worker dar.

Eine bildliche Kurzfassung für die Vorführung zeigt den Schreibweg.

![Vom Formular über die Fachregel zur Datenbank](../diagrams/request.png)

## Komponenten und Schnittstellen

| Schicht | Einstieg, Aufgabe und Datenvertrag |
|---|---|
| HTTP und Anmeldung | Apache beschränkt den DocumentRoot auf `laravel/public`. `bootstrap/app.php` registriert Webrouten und Rechteprüfung. Fortify verwendet das Modell Benutzer, überprüft aktiv/Passworthash und begrenzt Fehlversuche. Die Session enthält die Identität. `config/fa.php` enthält die Rollenrechte. |
| Oberfläche | `resources/views` enthält Blade-Vorlagen. Livewire verbindet Formularzustand und öffentliche Komponentenmethoden. Das Feld `wire:model` benennt den PHP-Zustand, ein Submit löst die Aktion aus. Das Layout liefert nur für die Rolle zugängliche Menüpunkte. |
| Fachlogik | Unter `app/Actions/Fertigung` verändern benannte Geschäftsvorgänge den Zustand. Beispiel: Werkstatt schließt ein offenes Zeitintervall und öffnet beim Tätigkeitswechsel das nächste. Statuswechsel prüft die Voraussetzungen der Freigabe. |
| Persistenz | Eloquent-Modelle bilden Tabellen und Beziehungen ab. Query Builder liest SQL-Sichten für Summen und Berichte. Die SQL-Dateien unter `datenbank` sind selbständig nutzbare Abgabe und Eingang der Laravel-Migrationen. Nachfolgende Migrationen ergänzen das Modell. |
| Ausgänge | HTML für interaktive Arbeit, HTTP-Antwort mit CSV für Auswertung, druckbares HTML für das Werkszeugnis. Der Browser erzeugt beim Drucken bei Bedarf ein PDF. Die Prototyp-Seite hat einen eigenen CSV-Export in JavaScript. |

## Fachlicher Datenfluss

```mermaid
erDiagram
    ARTIKEL ||--o{ ARBEITSPLAN_POSITION : besitzt
    ARBEITSPLATZ ||--o{ ARBEITSPLAN_POSITION : plant
    ARTIKEL ||--o{ FERTIGUNGSAUFTRAG : spezifiziert
    FERTIGUNGSAUFTRAG ||--o{ ARBEITSGANG : enthaelt
    ARBEITSGANG ||--o{ ZEITBUCHUNG : erfasst
    BENUTZER ||--o{ ZEITBUCHUNG : bucht
    ARBEITSGANG ||--o{ PRUEFPUNKT : erfordert
    FERTIGUNGSAUFTRAG ||--o{ AUFTRAG_ZERTIFIKAT : verlangt
    ZERTIFIKATSART ||--o{ AUFTRAG_ZERTIFIKAT : klassifiziert
```

Das Diagramm zeigt einen Ausschnitt. Die verbindlichen Fremdschlüssel und Datentypen stehen in `datenbank/01_schema.sql` und den späteren Migrationen. Der Test DatenmodellTest führt die Struktur- und Rechenprüfungen in MariaDB aus. Geplante Arbeitsgänge und Prüfmerkmale werden beim Anlegen für diesen Auftrag kopiert. Damit bleiben frühere Kosten und Prüfungen auch nach einer Stammdatenänderung nachvollziehbar. Auswertungen lesen u. a. `v_nachkalkulation_auftrag`. Bei der Unterbrechungsauswertung teilt Kennzahlen die Minuten durch die Summe innerhalb der Gruppe geplant/ungeplant. NULLIF schützt vor einer Division durch null.

```mermaid
sequenceDiagram
    actor AV
    participant UI as Auftrag anlegen · Blade
    participant LW as Livewire/AuftragAnlegen
    participant Action as Actions/Fertigung/AuftragAnlegen
    participant DB as MariaDB
    AV->>UI: Menge, Termin, Artikel und Zertifikat
    UI->>LW: speichern
    LW->>LW: Rechte und Eingaberegeln
    LW->>Action: validierte Werte
    Action->>DB: Plan laden und in Transaktion kopieren
    DB-->>Action: Auftrag, Arbeitsgänge und Prüfpunkte
    LW-->>AV: Auftragsdetail
```

Bei einer Verletzung der Validierung erhält das Formular Feldfehler. Fachfehler verwenden die Framework-Validierung. Ein Rechteverstoß wird auf der Serverseite abgelehnt. Datenbankfehler unterbrechen die Transaktion. In V3 bleiben Debugdetails im Browser standardmäßig verborgen. Apache-/Laravel-Protokolle sind lokal einsehbar. Das Abschalten des Debugmodus ersetzt keine Betriebskontrolle oder Berechtigungskonzeption.

## Architekturentscheidungen

| Ausgangsfrage | Entscheidung und Alternative | Preis, Risiko und überprüfter Nachweis |
|---|---|---|
| Mehrere Seiten bearbeiten dieselben fachlichen Objekte | Laravel-Schichten und Fach-Actions behalten. Einen zusätzlichen Repository-Layer hätte der bestehende Datenfluss nicht gebraucht. | Livewire- und SQL-Kenntnis bleiben nötig. Fachtests und Browserfall L-ORDER verfolgen denselben Auftrag. |
| Anlage und Änderung erzeugten eigene gleichlautende Feldregeln | `OrderHeaderRules::validationRules()` liefert gemeinsame Regeln. Die nur bei Anlage nötige Artikelprüfung bleibt am anlegenden Formular. | Gemeinsame Änderungen wirken auf beide Formulare. F016 und F017 prüfen Grenzen und Sperren. |
| Einzelne SQL-Kommentare verbinden zwei Wörter | Der bestehende Parser setzt beim Entfernen eines Blockkommentars ein Leerzeichen. Eine neue SQL-Parser-Abhängigkeit wäre für die kontrollierten Repository-Skripte aufwändig. | Kein Universalparser für Fremd-Dumps. Unit-Test und Ausführung der gelieferten SQL-Dateien mit Rollback. |
| Tests dürfen keinen Entwicklungsstand ersetzen | Separates Compose-Projekt, MariaDB-Volume, Cookie, Storage, Frontend-Build und Bootstrap-Cache. TestCase prüft Schema und tatsächliches Verbindungsziel. | Zusätzlicher Speicher. Fehlkonfiguration wird bei der gezielten Gegenprobe vor RefreshDatabase abgebrochen. |
| Build-Werkzeuge und Paketmeldungen | Vite direkt aufrufen und Laravel-/Tailwind-Plugins beibehalten. PHP-Abhängigkeiten innerhalb unterstützter Manifestgrenzen aktualisieren. | Binäre Artefakte dürfen sich ändern. Geprüft werden beide Lockfiles, Produktionsbuild, Manifest und ausgelieferte Bytes. |
| Bestehende URLs, Feldnamen und SQL-Namen | Fachlich etablierte deutsche Namen und öffentliche Verträge behalten. Neue interne Symbole folgen den dokumentierten englischen Konventionen. | Zweisprachige Navigation im Code. Glossar und Funktionsregister übersetzen die Begriffe. |

## Betrieb und Grenzen

Die [Installation](../developer/INSTALLATION_GUIDE.md) beschreibt Einrichtung, Berechtigungen, Sicherung und Wiederanlauf. Jeder Entwickler hat ein eigenes Volume. Git synchronisiert Code und Migrationen. Für echte Betriebsdaten wären u. a. Berechtigungskonzept, Datenschutz, TLS, Sicherung außerhalb des Hosts und überwachte Wiederherstellung gesondert abzunehmen. Die feste Testdatenmenge liefert weder Lastgrenzen noch einen Nachweis über beliebige Parallelität. Der [Codebase Guide](../developer/CODEBASE_GUIDE.md) führt die wichtigsten Eingaben bis zu den konkreten Methoden und Tabellen.

Die Entzugsentscheidung lebt in `Arbeitsgang::hasPendingWorkFor`. Die Komponente prüft Zugriffsrecht und Zugehörigkeit des Arbeitsgangs zum Auftrag. Das Modell prüft anschließend, ob der betreffende Werker eine offene gültige Buchung, eine offene Unterbrechung oder die ausstehende Messung hat. Seine bestehenden Eloquent-Beziehungen begrenzen die Abfrage auf diesen Arbeitsgang. Eine rein optische Sperre im Formular hätte Aufrufe über Livewire nicht abgesichert. F025 und F076 zeigen erlaubte und abgewiesene Änderungen.
