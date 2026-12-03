# Prototyp: HTML und Skripte

Warum manche Seiten des Prototyps eine eigene JS-Datei haben und andere nicht. Stand: 03.12.2026, geprüft am Stand von `main` vom 29.11.2026.

## Kurz

Die HTML-Datei ist die Seite selbst: Überschriften, Tabellen, Formulare, Knöpfe. Ohne JavaScript zeigt der Browser genau das, was in ihr steht. Ein Skript braucht eine Seite erst dann, wenn sie

- Inhalte aus `daten.js` einfüllt, statt sie fest im HTML stehen zu haben,
- etwas ausrechnet, zum Beispiel die Nachkalkulation,
- auf Eingaben reagiert, zum Beispiel Filter, Löschen oder einen neuen Auftrag,
- sich etwas merkt, zum Beispiel neue Aufträge im Speicher des Browsers.

Das kann HTML allein nicht.

## Test: jede Seite mit und ohne JavaScript

Alle 13 Seiten wurden im Browser einmal mit und einmal ohne JavaScript geladen (`hilfsskripte/seiten-mit-und-ohne-js.js`).

| Seite | eigenes Skript | Tabellenzeilen mit / ohne JS | Text mit / ohne JS (Zeichen) |
|---|---|---|---|
| `dashboard.html` (Hallenansicht) | nein | 8 / 8 | 2185 / 2185 |
| `messung.html` | nein | 2 / 2 | 737 / 737 |
| `index.html` (Anmeldung) | nein | 0 / 0 | 376 / 376 |
| `werker.html` | nein | 2 / 3 | 1592 / 1749 |
| `auftraege.html` | ja | 8 / 8 | 1923 / 1867 |
| `arbeitsplaetze.html` | ja | 8 / 8 | 1610 / 1397 |
| `auftrag-detail.html` | ja | 8 / 8 | 2206 / 2206 |
| `artikel.html` | ja | 13 / 4 | 3769 / 2024 |
| `auswertung.html` | ja | 12 / 3 | 2096 / 1264 |
| `benutzer.html` | ja | 25 / 10 | 2174 / 921 |
| `zertifikate.html` | ja | 6 / 0 | 2059 / 939 |
| `auftrag-anlegen.html` | ja | 4 / 0 | 1696 / 788 |
| `nachkalkulation.html` | ja | 8 / 0 | 2268 / 578 |

Daraus ergeben sich drei Arten von Seiten:

1. **Feste Seiten** (Hallenansicht, Messung, Werker-Terminal, Anmeldung): Alles steht im HTML, sie sehen ohne JavaScript gleich aus. Nur `werker.html` zeigt ohne JavaScript sogar mehr. Sie enthält die Ansicht für Werker und für die anderen Rollen, und `prototyp.js` entfernt den Teil, der nicht zur angemeldeten Rolle passt.
2. **Feste Inhalte mit Ergänzungen** (Aufträge, Arbeitsplätze, Auftragsdetail): Die Beispieldaten stehen im HTML, deshalb sehen sie ohne JavaScript fast gleich aus. Das Skript ergänzt, was sich ändern kann: in den Aufträgen neue Aufträge aus dem Browser-Speicher, Löschen und Filter, bei den Arbeitsplätzen Anlegen, Bearbeiten und Löschen. Das Auftragsdetail zeigt ohne Skript nur den festen Beispielauftrag FA-1002, für selbst angelegte Aufträge baut das Skript die Seite auf.
3. **Gerüste** (Nachkalkulation, Auftrag anlegen, Zertifikatsvorlagen, Artikel, Benutzer, Auswertung): Das HTML enthält leere Tabellen und Formulare, das Skript füllt sie aus `daten.js` und rechnet. Ohne JavaScript bleiben sie leer oder halb leer.

![Nachkalkulation mit und ohne JavaScript](prototyp-mit-und-ohne-js.png)

## Warum Daten und Rechnen in Skripten stehen

- **Daten an einer Stelle:** `daten.js` enthält die Testdaten einmal, dieselben wie in `02_testdaten.sql`. Stünden sie in jeder HTML-Datei, müsste man jede Änderung in mehreren Dateien nachziehen.
- **Rechnen statt abtippen:** Die Nachkalkulation rechnet seit dem 29.11. aus den Minuten, wie die Sichten in der Datenbank (`nachkalkulation` in `gemeinsam.js`). Vorher standen die Zahlen fest im Text.
- **Gerüst und Verhalten getrennt:** HTML für den Aufbau, CSS für das Aussehen, JavaScript für Daten und Klicks. In der Laravel-App ist es genauso: Blade-Vorlage für den Aufbau, Livewire-Komponente für die Logik.
- **Eigene Datei statt Skript im HTML:** Ein `<script>` direkt in der HTML-Datei würde genauso laufen. Bei Nachkalkulation, Auswertung und Benutzer war das bis zum 29.11. so. Eigene Dateien sind kürzer, lassen sich Abschnitt für Abschnitt kommentieren, und `daten.js`, `gemeinsam.js` und `prototyp.js` nutzen alle Seiten gemeinsam.

## Warum die Seiten von Joss kein eigenes Skript haben

- `dashboard.html`, `werker.html` und `messung.html` laden nur `prototyp.js`. Im Kopf von `werker.html` steht: „Diese Seite zeigt feste Beispieldaten und braucht kein eigenes Skript“.
- Am 12.11.2026 wurden Werker-Terminal und Messseite im Prototyp „wie in der App von Joss“ nachgebaut, als feste HTML-Seiten. Am 19.11. hat Joss im Prototyp nur kleine Änderungen gemacht, unter anderem an `dashboard.html` und `werker.html`.
- Die Aufteilung „eine HTML-Datei, ein gleichnamiges Skript“ kam am 29.11.: zuerst für die Seiten der Arbeitsvorbereitung aus `stammdaten.js`, dann für Nachkalkulation, Auswertung und Benutzer. Die drei festen Seiten hatten kein Skript, das man hätte auslagern können. Sie bekamen nur Kommentare.
- Joss hat in der Laravel-App gearbeitet, zum Beispiel an `Terminal`, `Messung` und `MeisterStartseite` unter `laravel/app/Livewire/`. Dort braucht es keine eigenen JS-Dateien: Livewire führt die Logik in PHP auf dem Server aus und bringt das nötige JavaScript selbst mit. Die Blade-Vorlagen dieser Seiten enthalten kein `<script>`.

## Folge für die Vorführung

Hallenansicht, Werker-Terminal und Messung lesen weder `daten.js` noch den Speicher im Browser. Ein neuer Auftrag aus „Auftrag anlegen“ steht danach in der Auftragsliste, erscheint aber nicht in Hallenansicht oder Werker-Terminal. Den ganzen Ablauf mit echten Daten zeigt nur die Laravel-App.

## Antworten, wenn jemand fragt

- „Die HTML-Datei ist das Gerüst der Seite. Die JS-Datei füllt es mit Daten, rechnet und reagiert auf Klicks. Eine Seite, deren Inhalt fest ist, braucht deshalb kein eigenes Skript.“
- „Hallenansicht, Werker-Terminal und Messung sind im Prototyp feste Ansichten zum Durchklicken. Programmiert sind sie in der Laravel-App. Dort arbeitet der Server mit der Datenbank, und Livewire bringt das JavaScript selbst mit.“

## Falls ihr es ändern wollt

Die drei festen Seiten nach dem Muster der anderen umbauen: `daten.js` und `gemeinsam.js` laden, und je ein Skript (`dashboard.js`, `werker.js`, `messung.js`) füllt die Seite aus den Daten. Dann zeigen sie auch neue Aufträge aus dem Browser-Speicher.
