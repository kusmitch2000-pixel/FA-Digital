# Prototyp: Seiten ohne eigenes Skript

Warum Hallenansicht, Werker-Terminal und Messung im Prototyp keine eigene JS-Datei haben. Stand: 03.12.2026, geprüft am Stand von `main` vom 29.11.2026.

## Kurz

Die drei Seiten sind feste Beispielseiten zum Durchklicken. Programmiert sind sie in der Laravel-App. Ohne veränderliche Inhalte hat ein eigenes Skript nichts zu tun.

## Belege im Code

- `dashboard.html`, `werker.html` und `messung.html` laden nur `prototyp.js` für Anmeldung und Rollen. `daten.js`, `gemeinsam.js` und ein eigenes Seiten-Skript laden sie nicht.
- Im Kopf von `werker.html` steht: „Diese Seite zeigt feste Beispieldaten und braucht kein eigenes Skript“.
- Die Inhalte stehen fest im HTML, zum Beispiel die Aufträge FA-1000 bis FA-1004 in der Hallenansicht.

## Wie es dazu kam

| Datum | Was |
|---|---|
| 12.11.2026 | Werker-Terminal und Messseite im Prototyp „wie in der App von Joss“ nachgebaut, als feste HTML-Seiten |
| 19.11.2026 | Joss passt Werker-Terminal und Meister-Übersicht in der App an, im Prototyp nur kleine Änderungen, unter anderem an `dashboard.html` und `werker.html` |
| 29.11.2026 | Aufteilung „eine HTML-Datei, ein gleichnamiges Skript“: zuerst die Seiten der Arbeitsvorbereitung aus `stammdaten.js`, dann Nachkalkulation, Auswertung und Benutzer (Skript vorher direkt im HTML) |

Die drei festen Seiten hatten kein Skript, das man hätte auslagern können. Sie bekamen am 29.11. nur Kommentare.

Joss hat in der Laravel-App gearbeitet, zum Beispiel an `Terminal`, `Messung` und `MeisterStartseite` unter `laravel/app/Livewire/`. Dort braucht es keine eigenen JS-Dateien: Livewire führt die Logik in PHP auf dem Server aus und bringt das nötige JavaScript selbst mit. Die Blade-Vorlagen dieser Seiten enthalten kein `<script>`.

## Folge für die Vorführung

Die drei Seiten lesen weder `daten.js` noch den Speicher im Browser. Ein neuer Auftrag aus „Auftrag anlegen“ steht danach in der Auftragsliste, erscheint aber nicht in Hallenansicht oder Werker-Terminal. Den ganzen Ablauf mit echten Daten zeigt nur die Laravel-App.

## Antwort, wenn jemand fragt

„Hallenansicht, Werker-Terminal und Messung sind im Prototyp feste Ansichten zum Durchklicken. Programmiert sind sie in der Laravel-App. Dort arbeitet der Server mit der Datenbank, und Livewire bringt das JavaScript selbst mit.“

## Falls ihr es ändern wollt

Die drei Seiten nach dem Muster der anderen umbauen: `daten.js` und `gemeinsam.js` laden und je ein Skript (`dashboard.js`, `werker.js`, `messung.js`) füllt die Seite aus den Daten. Dann zeigen sie auch neue Aufträge aus dem Browser-Speicher.
