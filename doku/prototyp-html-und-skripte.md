# Prototyp: HTML und Skripte

Warum manche Seiten des Prototyps eine eigene JS-Datei haben und andere nicht. Stand: 03.12.2026, geprüft am Stand von `main` vom 29.11.2026.

## Kurz

Die HTML-Datei ist die Seite selbst: Überschriften, Tabellen, Formulare, Knöpfe. Ohne JavaScript zeigt der Browser genau das, was in ihr steht. Ein Skript braucht eine Seite erst dann, wenn sie

- Inhalte aus `daten.js` einfüllt, statt sie fest im HTML stehen zu haben,
- etwas ausrechnet, zum Beispiel die Nachkalkulation,
- auf Eingaben reagiert, zum Beispiel Filter, Löschen oder einen neuen Auftrag,
- sich etwas merkt, zum Beispiel neue Aufträge im Speicher des Browsers.

Das kann HTML allein nicht.

## Warum der Prototyp JavaScript braucht: Ersatz für PHP und Datenbank

GitHub Pages liefert nur fertige Dateien aus: HTML, CSS und JavaScript. Dahinter gibt es kein PHP und keine Datenbank. Alles, was in der App PHP und MariaDB erledigen, muss im Prototyp deshalb der Browser selbst machen. Die einzige Programmiersprache, die ein Browser ausführt, ist JavaScript.

| Aufgabe | In der App | Im Prototyp |
|---|---|---|
| Anmeldung und Rechte | PHP: Fortify prüft das Passwort, `config/fa.php` die Rechte, auf dem Server | `prototyp.js` merkt sich den Test-Benutzer und blendet fremde Seiten und Knöpfe aus |
| Formulare annehmen | PHP auf dem Server | `prototyp.js` fängt das Absenden ab, weil GitHub Pages keine Formulare annimmt (Fehler 405) |
| Daten bereitstellen | MariaDB, Tabellen | `daten.js` |
| Daten speichern | MariaDB | Speicher im Browser über `lesen` und `schreiben` in `gemeinsam.js` |
| Rechnen | MariaDB, 14 Sichten, an einzelnen Stellen PHP | `gemeinsam.js`: `vorkalkulation`, `nachkalkulation`, `ampel` |
| Seite füllen, auf Klicks reagieren | PHP mit Blade und Livewire | die Seiten-Skripte, zum Beispiel `auftraege.js` |

Die JS-Dateien sind im Prototyp also der Ersatz für PHP und die Datenbank. `prototyp.js` sagt das selbst: „Nur für den Prototyp. Mit PHP bzw. Laravel (Ordner laravel/) fällt die Datei weg.“

Zwei Unterschiede bleiben:

- **Kein echter Schutz:** Der Prototyp prüft kein Passwort, und die Rechte sind nur ausgeblendet. Im Kopf von `prototyp.js` steht: „Das ist nur Darstellung, kein Schutz. Die echte Prüfung macht die Laravel-App.“
- **Nur ein Browser:** Was jemand speichert, bleibt in seinem Browser. Andere sehen es nicht.

**Satz für die Präsentation:** „Der Prototyp hat weder PHP noch eine Datenbank, weil GitHub Pages nur fertige Dateien ausliefert. Deshalb übernehmen die JS-Dateien deren Aufgaben im Browser: Sie prüfen die Rolle, liefern die Daten, rechnen und speichern.“

## Definitionen, wie die Dateien bei FA-Digital aussehen

### HTML-Datei

> Eine HTML-Datei beschreibt den Aufbau einer Seite: Kopfzeile, Menü, Überschriften, Tabellen, Formulare und Knöpfe. Der Browser liest sie und zeigt sie an. Sie rechnet nichts und merkt sich nichts.

Bei uns sind es 13 Dateien in `prototyp/`, zum Beispiel `auftraege.html`. Darin steht:

- **im Kopf (`<head>`):** der Titel, `style.css` für das Aussehen und die Skripte, die der Browser laden soll
- **im Inhalt (`<body>`):** Kopfzeile, Menü links und der eigentliche Inhalt der Seite
- **feste Beispieldaten** oder **leere Stellen mit einer `id`**, die ein Skript füllt, zum Beispiel `<tbody id="auftrags-liste">`
- **Markierungen für Rollen** wie `data-rolle="werker"`, die `prototyp.js` auswertet
- **Kommentare** `<!-- … -->`, die erklären, welcher Teil was macht

### JS-Datei

> Eine JS-Datei enthält JavaScript, ein Programm, das im Browser läuft. Es füllt das Gerüst der HTML-Datei mit Daten, rechnet, reagiert auf Klicks und speichert im Browser.

Bei uns sind es 12 Dateien in `prototyp/`, von vier Arten:

| Datei | Aufgabe |
|---|---|
| `prototyp.js` | Anmeldung und Rollen: wer angemeldet ist und welche Seiten und Knöpfe diese Rolle sehen darf (`seiteFreigegeben()`) |
| `daten.js` | nur Daten: die Testdaten, dieselben wie in `02_testdaten.sql`. Der Ersatz für die Datenbank |
| `gemeinsam.js` | Werkzeuge für alle Seiten: speichern (`lesen`, `schreiben`) und rechnen (`vorkalkulation`, `nachkalkulation`, `ampel`) |
| 9 Seiten-Skripte | je Seite eines mit demselben Namen, zum Beispiel `auftraege.js` zu `auftraege.html` |

Jedes Seiten-Skript hat oben einen Kopfkommentar, darunter Abschnitte mit Trennlinien und ganz unten `if (seiteFreigegeben()) { … }`.

### Wie beide zusammenarbeiten, am Beispiel Aufträge

```
auftraege.html, im Kopf:
  <script src="prototyp.js?v=2026-11-29-3" defer></script>
  <script src="daten.js?v=2026-11-29-3" defer></script>
  <script src="gemeinsam.js?v=2026-11-29-3" defer></script>
  <script src="auftraege.js?v=2026-11-29-3" defer></script>

auftraege.html, im Inhalt:
  <tbody id="auftrags-liste"> … </tbody>

auftraege.js:
  const tabelle = document.getElementById("auftrags-liste");   // findet die Stelle im HTML
  …
  if (seiteFreigegeben()) {                                     // nur, wenn die Rolle die Seite sehen darf
    auftraegeSeite();
  }
```

1. Der Browser liest die HTML-Datei und baut daraus die Seite.
2. `defer` heißt: Erst danach laufen die vier Skripte, in der angegebenen Reihenfolge.
3. Das Seiten-Skript findet die leeren Stellen über ihre `id` und füllt sie.
4. `?v=2026-11-29-3` ist eine Versionsnummer. Sie sorgt dafür, dass der Browser nach einer Änderung die neue Datei lädt statt einer alten aus seinem Zwischenspeicher.

### In der App

Die App hat keine `.html`-Dateien, sondern Blade-Vorlagen (`*.blade.php`). Das ist HTML mit Platzhaltern, die PHP auf dem Server füllt. Eigene JS-Dateien hat sie nicht, im Browser läuft nur das JavaScript von Livewire.

### Merksatz

„Die HTML-Datei ist das Gerüst der Seite. Die JS-Datei ist das Programm, das dieses Gerüst im Browser mit Daten füllt, rechnet und auf Klicks reagiert. Für das Aussehen sorgt `style.css`.“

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
