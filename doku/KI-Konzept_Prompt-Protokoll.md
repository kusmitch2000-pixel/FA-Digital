# KI-Konzept FA-Digital

Stand: 13.12.2026

Dieses Dokument hält fest, wie wir die KI eingesetzt haben: was wir ihr vorgegeben haben, was sie daraus gemacht hat und was wir danach geändert oder verworfen haben. Die Kapitel 1 bis 4 beschreiben die Arbeit von Daniel Maier (Arbeitsvorbereitung, Datenmodell, Website). Kapitel 5 zeigt, wer im Team welchen Teil erarbeitet hat.

## 1. Werkzeuge

| Werkzeug | Wofür |
|---|---|
| Claude Code (Desktop-App), überwiegend mit dem Modell Claude Opus 5.5 | Code, SQL und Tests nach unseren Vorgaben |
| GitHub | Gemeinsamer Stand, Historie je Person, Website über GitHub Pages |
| Docker Desktop | Gleiche Umgebung für die App auf jedem Rechner |

Die KI arbeitet im Projektordner: Sie liest die Dateien, ändert sie und startet die Tests. Was sie gebaut hat, prüfen wir im Browser, bevor es in den gemeinsamen Stand kommt.

## 2. So arbeiten wir mit der KI

Wir gehen Reiter für Reiter vor:

1. Wir öffnen einen Reiter der Website und sehen ihn uns aus Sicht des Benutzers an.
2. Wir sagen der KI, was dort fehlt oder anders sein soll: welche Werte angezeigt werden, wie die Ansicht aufgebaut ist, welche Knöpfe es braucht.
3. Die KI setzt das um.
4. Wir klicken den Reiter durch.
5. Was fachlich nicht stimmt oder zu kompliziert ist, geben wir mit einer neuen Vorgabe zurück.

Diese Regeln haben wir der KI mitgegeben:

- **Die Fachlichkeit kommt von uns.** Stationen, Produkte, Rollen, Zertifikate und Abläufe legen wir fest. Die KI darf Vorschläge machen, entscheidet aber nicht.
- **Schritt für Schritt.** Eine Änderung nach der anderen, damit wir jede nachvollziehen können.
- **Rückmeldungen des Professors einarbeiten.** Was er in der Veranstaltung angemerkt hat, geben wir direkt als Vorgabe weiter (siehe unten).
- **Einfacher Code.** Nicht komplexer als nötig. Wir müssen jede Stelle selbst erklären können.
- **Kommentare als Überschrift.** Jeder Abschnitt im Code bekommt einen Kommentar, der sagt, was er auf der Website bewirkt. So finden wir sofort den Teil des Codes, den wir für eine bestimmte Änderung auf der Website bearbeiten müssen.
- **Jede Rolle sieht nur ihre Reiter.** Die Informationen sind für den Benutzer gebündelt, der sie braucht.
- **Ein Datenmodell.** Die SQL-Skripte aus unserer Abgabe sind die einzige Quelle für Tabellen und Berechnungen.
- **Jeder in seinem Bereich.** In die Bereiche der anderen greift die KI nur nach Absprache ein.
- **Prüfen statt glauben.** Automatische Tests und ein Durchlauf im Browser gehören zu jeder Änderung.
- **Keine echten Daten.** Im Projekt stehen nur Beispieldaten und Test-Benutzer.

### Rückmeldungen des Professors

| Wann | Rückmeldung | Was wir daraufhin vorgegeben haben |
|---|---|---|
| 01.10.2026 | Bedienerfreundlicher werden: Informationen gebündelt für den richtigen Benutzer, schlankere Übersichten, Bereiche aufteilen | Jede Rolle bekommt ein eigenes Menü und eine eigene Startseite (3.5, 3.6) |
| 01.10.2026 | Eine eigene Ansicht für den Meister mit einigen Fertigungsaufträgen | Schlanke Meister-Ansicht mit den laufenden Aufträgen (3.5) |
| 01.10.2026 | Schon bei der Auftragserstellung angeben, welche Prüfzertifikate nötig sind, die Prüfpunkte dann dem Werker bereitstellen | Zertifikate werden beim Anlegen des Auftrags gewählt, daraus entsteht die Checkliste des Werkers (3.5, 3.9) |
| 01.10.2026 | Gute Idee: Abweichungen in die neue Kalkulation übernehmen | Soll-Zeit-Vorschlag aus den Ist-Werten mit Historie der Änderungen (3.5, 3.11) |
| 29.11.2026 | Der Code muss einfacher werden, wir müssen ihn erklären können | Code vereinfacht, jeder Abschnitt mit Kommentar-Überschrift (3.13) |
| 29.11.2026 | Die letzte Abgabe war unübersichtlich | Abgabe-Übersicht mit jedem Reiter und dem Code dahinter (3.14) |

### Überblick: Unsere Vorgaben je Reiter

| Reiter | Was wir vorgegeben haben | Eintrag |
|---|---|---|
| Hallenansicht | Eine Karte je Arbeitsplatz: frei oder belegt, wer dort woran arbeitet, wie viel der Soll-Zeit verbraucht ist, mit Ampel. Keine großen Status-Kacheln. | 3.2 |
| Werker-Terminal | Zeiten zum Auftrag buchen. Beim Unterbrechen einen Grund wählen. Die Checkliste im Arbeitsgang abarbeiten, die Werte liefern das Werkszertifikat. | 3.3 |
| Menü je Rolle | Jeder Benutzer sieht nur die Reiter, die er für seine Arbeit braucht. Der Meister bekommt eine eigene, schlanke Ansicht. | 3.6 |
| Auftrag anlegen | Produkt auswählen, Menge, Liefertermin, geforderte Zertifikate. | 3.8, 3.10 |
| Aufträge | Filtern nur nach dem Status, die Liste zeigt, welches Teil gerade in welchem Prozess ist. Links eine Suche für ein bestimmtes Teil. Löschen und bearbeiten vor dem Start. | 3.10 |
| Artikel und Arbeitspläne | Jedem Artikel seine Arbeitsschritte zuordnen, in fester Reihenfolge. Soll-Zeiten über „Bearbeiten“ mit Pflicht-Begründung, die in der Historie landet. Prüfmerkmale je Arbeitsgang pflegen. | 3.8, 3.11 |
| Zertifikate | Ein eigener Reiter, in dem die Arbeitsvorbereitung eigene Zertifikate für bestimmte Produkte anlegt. | 3.9 |
| Arbeitsplätze | Neu anlegen, bearbeiten und löschen. Die vorhandenen Arbeitsplätze bleiben sichtbar. | 3.12 |

## 3. Prompt-Protokoll

Die Prompts sind gekürzt und sprachlich geglättet. Verständnisfragen und organisatorische Schritte sind nicht aufgeführt.

### 3.1 Projektidee (27.09.2026)

**Prompt:**
> Wir wollen Schritt für Schritt eine Website aufbauen. Ein Fertigungsauftrag soll digital werden: Zeiten und Arbeitsschritte werden zum Auftrag im System gebucht, daraus entstehen eine Übersicht und die Nachkalkulation.

Mitgegeben: die Aufgabenstellung aus der Veranstaltungsunterlage.

**Ergebnis der KI:**
- Vorschlag für Rollen, Auftragsstatus und Anwendungsfälle
- Rechenweg der Nachkalkulation: Soll-Zeit = Rüstzeit + Menge × Stückzeit, Kosten über den Stundensatz des Arbeitsplatzes
- Ein erster klickbarer Entwurf aus HTML-Seiten
- Empfehlung, bei HTML, PHP und MariaDB ohne Framework zu bleiben

**Was wir entschieden haben:** Rollen, Status und Rechenweg haben wir übernommen. Bei der Technik sind wir später einen anderen Weg gegangen (siehe 3.7).

### 3.2 Reiter Hallenansicht (27.09.2026)

**Prompt:**
> Der Schwerpunkt liegt auf dem, was während und nach der Produktion passiert: Werker buchen Zeiten, am Ende stehen Soll-Ist-Vergleich und Kosten. Baue das Dashboard zur Hallenansicht um: eine Karte pro Arbeitsplatz. Darauf steht, ob er frei oder belegt ist, wer dort woran arbeitet und wie viel der Soll-Zeit schon verbraucht ist, mit Ampel. Die Status-Kacheln fallen weg oder werden klein.

**Ergebnis der KI:** Das Dashboard zeigt jetzt die Halle mit einer Karte je Arbeitsplatz. Die Ampel ist grün bis 80 % der Soll-Zeit, gelb bis 100 %, darüber rot.

**Was wir entschieden haben:** Aufbau und Inhalt der Karten stammen von uns. Die Grenzen der Ampel haben wir übernommen.

### 3.3 Reiter Werker-Terminal: Unterbrechungen und Checklisten (27.09.2026)

**Prompts:**
> Ergänze im Werker-Terminal einen Unterbrechungsgrund: Beim Unterbrechen wählt der Werker einen Grund, zum Beispiel Material fehlt, Maschinenstörung oder Pause. Die Auswertung zeigt dann, wo Zeit verloren geht.

> Die Werker arbeiten in ihrem Arbeitsgang Checklisten ab und liefern damit die Daten für die Werkszertifikate. Lege das als eigenen Prozess an.

**Ergebnis der KI:** Unterbrechen geht nur mit Grund, die Auswertung fasst die Gründe zusammen. Arbeitsgänge haben eine Checkliste mit Prüfpunkten, deren Werte in das Werkszertifikat fließen.

### 3.4 Fachkonzept (27.09.2026)

**Prompts:**
> Gleiche das Fachkonzept an die Vorgaben des Professors an und gib es als Word-Datei aus.

> Nimm die Stammdatenpflege erst einmal heraus, weil wir noch nicht wissen, wie wir das mit den Auftragsdaten umsetzen wollen.

> Nimm nur die Anwendungsfälle, die wir grün markiert haben, und passe das Inhaltsverzeichnis an.

**Ergebnis der KI:** Fachkonzept mit Prozessdiagrammen, Anwendungsfällen als „Als … möchte ich …“ und einem Abschnitt zu nicht-funktionalen Anforderungen.

**Was wir geändert haben:** Die KI hatte zuletzt 18 Anwendungsfälle vorgeschlagen. Das war zu viel. Wir haben im Team die 12 ausgewählt, die wir wirklich umsetzen.

### 3.5 Rückmeldung des Professors und Datenmodell (11.10.2026)

**Prompt:**
> Verbessere das mit den Informationen aus der Vorlesung vom 01.10.: bedienerfreundlicher, Informationen gebündelt für den richtigen Benutzer, eine eigene Ansicht für den Meister, Zertifikate schon bei der Auftragserstellung angeben, Abweichungen in die neue Kalkulation übernehmen. Als Nächstes geben wir das Datenmodell ab.

**Ergebnis der KI:**
- Datenmodell für MariaDB als SQL-Skripte: 14 Tabellen mit Fremdschlüsseln und Prüfregeln, 14 Sichten, Testdaten, Beispielabfragen
- Die Rückmeldung steckt im Modell: Zertifikate am Auftrag, Soll-Zeit-Vorschlag mit Historie der Änderungen, eine Sicht für den Meister
- Beschreibung des Datenmodells mit ER-Diagramm

**Was wir geändert haben:** Die Beschreibung haben wir im Team überarbeitet und als Version 2 abgegeben. Die Skripte haben wir in phpMyAdmin selbst ausgeführt und geprüft.

### 3.6 Menü je Rolle (11.10.2026)

**Prompt:**
> Setze die verschiedenen Benutzer auch auf unserer Website um. Jeder soll nur die Reiter sehen, die er für seine Arbeit braucht.

**Ergebnis der KI:** Anmeldeseite mit Test-Benutzern. Menü, Startseite und Knöpfe richten sich nach der Rolle: Der Werker landet im Terminal, der Meister in der Hallenansicht, die Arbeitsvorbereitung bei den Aufträgen, das Controlling in der Nachkalkulation. Fremde Seiten zeigen „Kein Zugriff“.

### 3.7 App mit Datenbank (11.10.2026)

**Prompt:**
> Baue das Laravel-Grundgerüst von Joss in unsere neueste Version ein und verbinde es mit unserem Datenmodell. Beachte dabei die Programmierstruktur mit Livewire und Docker.

**Ergebnis der KI:** Joss hatte ein Grundgerüst mit Laravel, Livewire und Docker gebaut. Die KI hat es auf unser Datenmodell und unsere 12 Anwendungsfälle umgestellt. Die App führt genau unsere SQL-Skripte aus, statt die Tabellen ein zweites Mal zu beschreiben. Dazu fünf Rollen mit eigenem Menü und die Rechte in einer einzigen Datei.

**Was wir entschieden haben:** Wir bauen auf dem Grundgerüst von Joss auf, weil Anmeldung, Rechte und Datenbankzugriff damit sicher gelöst sind. Die Fachlichkeit bleibt in unseren SQL-Skripten und in eigenen PHP-Klassen, damit wir sie erklären können (siehe DV-Konzept, Kapitel 2).

### 3.8 Daten aus unserer Fertigung in allen Reitern (12.11.2026)

**Prompt:**
> Baue in die Website ein: Aufträge anlegen mit Produkt, Menge und Liefertermin. Rohteil ist Blech. Stationen: Auslasern (2D-Teil), Umformen (Kanten zu einer Wanne), Bearbeitung (Zusammenschweißen), Zerspanung (Fräsen, Drehen), Lackierung, Versand. Produkte sind Verkleidungsteile für Zerspanungsmaschinen und Zerspanteile wie Welle und Flansch. Jedem Artikel werden seine Arbeitsschritte zugeordnet. Pass danach die Daten in der Hallenansicht, im Terminal und bei den Aufträgen an.

**Ergebnis der KI:** Neue Testdaten für Website und Datenbank: Arbeitsplätze vom Laser bis zum Versand, fünf Artikel mit Arbeitsplänen. Alle Reiter zeigen dieselben Daten.

**Was wir geändert haben:** Vorher standen erfundene Stationen der KI in den Daten (Säge, Messplatz), die nicht zu einer Blechfertigung passten. Die neuen Stationen und Produkte stammen von uns.

### 3.9 Reiter Zertifikate (12. und 15.11.2026)

**Prompts:**
> Die Arbeitsvorbereitung soll in einem eigenen Reiter eigene Zertifikate für bestimmte Produkte erstellen können.

> Beim Anlegen eines Auftrags sollen nur die Zertifikate angeboten werden, die zum Artikel passen, nicht das Dichtheitsprotokoll für einen Flansch. Vereinheitliche außerdem die Namen, „Werkszertifikate“ und „Zertifikate“ verwirren.

**Ergebnis der KI:** Reiter „Zertifikatsvorlagen“ für eigene Zertifikate wie Lackprüfprotokoll und Dichtheitsprotokoll. Ein Zertifikat gilt für die Artikel, in deren Arbeitsplan es Prüfmerkmale hat. Die Seite für den Meister heißt jetzt einheitlich „Zertifikatsfreigabe“.

### 3.10 Reiter Aufträge (13. bis 15.11.2026)

**Prompts:**
> In der Arbeitsvorbereitung fehlt ein Knopf zum Löschen. Wir wollen neue Aufträge anlegen und auch wieder löschen können.

> Optimiere den Filter der Aufträge, damit man wirklich filtern kann. Gefiltert wird nur nach dem Status, und man sieht, welches Teil gerade in welchem Prozess ist. Links daneben kommt die Suche, wenn man ein bestimmtes Teil sucht.

> Ein Auftrag soll sich nach dem Anlegen noch bearbeiten lassen: Menge, Termin, Kunde und Zertifikate.

**Ergebnis der KI:**
- Aufträge lassen sich löschen, solange niemand daran gearbeitet hat
- Auftragsliste mit Suche links, Status-Knöpfen mit Anzahl und der Spalte „aktueller Prozess“
- Bearbeiten bis zum ersten Start

**Was wir korrigiert haben:** Der erste Filter sah wie ein Filter aus, wirkte aber nicht richtig. Erst mit unserer genaueren Vorgabe (nur Status, Suche links) hat er funktioniert.

### 3.11 Reiter Artikel und Arbeitspläne (15. und 16.11.2026)

**Prompts:**
> Arbeitsgänge lassen sich nur entfernen und neu anlegen. Füge einen Knopf „Bearbeiten“ hinzu. Wer eine Soll-Zeit ändert, muss eine Begründung angeben, die in der Historie landet.

> Das Umsortieren ergibt beim Arbeitsplan keinen Sinn, weil die Teile immer in einer bestimmten Reihenfolge bearbeitet werden.

> Prüfmerkmale wie „Kantwinkel 90° ±1°“ sollen je Arbeitsgang gepflegt werden können, nicht nur über die Zertifikate.

**Ergebnis der KI:**
- Knopf „Bearbeiten“ für Rüst- und Stückzeit mit Pflicht-Begründung und Eintrag in der Historie
- Der Arbeitsplan steht in der Reihenfolge des Fertigungsflusses, ohne Pfeile zum Umsortieren
- Prüfmerkmale je Arbeitsgang anlegen, ändern und löschen

**Was wir entschieden haben:** Den Abschnitt „Soll-Zeiten mit Ist-Werten abgleichen“ wollten wir zuerst entfernen, weil das Controlling ähnliche Zahlen zeigt. Wir haben ihn behalten, weil die Arbeitsvorbereitung die Soll-Zeiten pflegt.

### 3.12 Reiter Arbeitsplätze (15.11.2026)

**Prompts:**
> Bei den Arbeitsplätzen muss man wirklich einen neuen Arbeitsplatz anlegen können.

> Die vorhandenen Arbeitsplätze müssen trotzdem alle angezeigt werden.

> Einen neuen Arbeitsplatz kann ich nicht mehr entfernen. Füge Knöpfe zum Bearbeiten und Löschen hinzu.

**Ergebnis der KI:** Arbeitsplätze lassen sich anlegen, bearbeiten und löschen.

**Was wir korrigiert haben:** Nach dem ersten Umbau waren alle vorhandenen Arbeitsplätze aus der Liste verschwunden. Das haben wir beim Durchklicken gemerkt und zurückgegeben.

### 3.13 Code vereinfachen und mit Kommentaren betiteln (29.11.2026)

**Prompts:**
> Gestalte den Code einfacher. Der Professor hat gesagt, dass wir den Code erklären müssen.

> Betitle jeden Abschnitt im Code mit einem Kommentar. Wir wollen sehen, welchen Teil des Codes wir bearbeiten müssen, um auf der Website eine bestimmte Wirkung zu erzielen.

> Geh noch einmal alles durch: ob der Code nicht zu komplex ist und ob jeder Absatz einen Kommentar hat.

**Ergebnis der KI:**
- Der Code der Arbeitsvorbereitung ist gekürzt, Checkliste und Zertifikatsprüfung stehen jeweils an einer Stelle.
- Website: Jede Seite hat ein gleichnamiges Skript (zum Beispiel `auftraege.html` und `auftraege.js`), dazu `daten.js` für die Beispieldaten und `gemeinsam.js` für gemeinsame Funktionen.
- Jedes Skript beginnt mit einer Liste, was es auf der Seite tut. Die Abschnitte darunter tragen dieselbe Nummer. Beispiel aus `auftraege.js`:

```js
// Die Beispielaufträge stehen fest im HTML. Dieses Skript ergänzt:
// 1. neu angelegte Aufträge oben in der Tabelle
// 2. Löschen von Aufträgen, an denen noch niemand gearbeitet hat
// 3. den Filter: Suche links, Status als Knöpfe mit Anzahl
```

Soll sich zum Beispiel der Filter ändern, ist sofort klar, dass Abschnitt 3 die richtige Stelle ist.

### 3.14 Abgabe-Übersicht (29.11.2026)

**Prompt:**
> Die letzte Abgabe war für den Professor zu unübersichtlich. Erstelle eine Übersicht, in der jeder Reiter unserer Website verlinkt ist, zusammen mit dem Code dahinter, damit wir ihn auf Nachfrage zeigen können. Bitte nicht zu komplex, wir müssen alles selbst erklären können.

**Ergebnis der KI:** Abgabe-Übersicht mit Links zu jedem Reiter, zum Code dahinter und einer Erklärung des Codes der Arbeitsvorbereitung Abschnitt für Abschnitt.

**Was wir geändert haben:** Den Abgabeordner haben wir auf das Nötigste verkleinert: Übersicht, Website, Datenbank und Dokumente.

### 3.15 Peer-Review einarbeiten (13.12.2026)

**Prompts:**
> Prüfe die Befunde aus dem Peer-Review und ändere, was nötig ist.

> Setze die übrigen Befunde nach deiner Empfehlung um. Joss hat bei Punkt 2 zugestimmt.

**Ergebnis der KI:**
- Jeder Befund wurde am Code geprüft, bevor etwas geändert wurde. Ein Befund traf nicht zu (Zeitzone).
- 25 Befunde sind behoben, 16 davon mit einem eigenen Test, unter anderem fehlende Erfolgsmeldungen, Überschneidungen bei Buchungskorrekturen, mehr Gutteile als der vorherige Arbeitsgang und eine Sicherheitslücke bei Artikelnummern mit Apostroph.
- Benutzer lassen sich jetzt auch ändern.
- 67 Tests bestanden

**Was wir entschieden haben:** Welche Befunde nicht umgesetzt werden, haben wir mit Begründung festgehalten (DV-Konzept, Kapitel 12). Ob ein Auftrag mit Zertifikat ohne Prüfpunkte direkt fertig wird, hat Joss entschieden, weil es seinen Bereich betrifft.

## 4. Was gut lief und wo die KI danebenlag

**Gut:**
- Fachliche Sätze reichen als Vorgabe. „Soll-Zeit nur mit Begründung ändern“ wurde zu Formular, Prüfung, Historie und Test.
- Website, Datenbank und App zeigen dieselben Beispieldaten und rechnen mit denselben Formeln.
- Zu jeder Änderung entstehen automatische Tests.

**Nicht gut:**
- **Zu viel.** Aus einer offenen Frage wurden 18 Anwendungsfälle. Den Umfang mussten wir selbst begrenzen.
- **Zu kompliziert.** Der erste Code war für uns schwer zu erklären. Erst die klare Vorgabe „einfach, jeder Abschnitt mit Kommentar-Überschrift“ hat das geändert.
- **Fachlich daneben.** Erfundene Stationen, ein Arbeitsplan zum Umsortieren, ein Filter, der nicht filtert, verschwundene Arbeitsplätze. Solche Fehler findet nur, wer die Fertigung kennt und die Seite wirklich bedient.
- **Grüne Tests sind kein Beweis.** Trotz 60 bestandener Tests fand das Peer-Review 31 Befunde. Tests prüfen nur, woran jemand gedacht hat.

**Was wir daraus mitnehmen:** Die KI ersetzt nicht das Durchklicken und nicht das eigene Verständnis. Am besten funktioniert sie mit kleinen, fachlich klaren Vorgaben je Reiter und einer festen Regel, wie einfach das Ergebnis sein muss.

## 5. Wer hat was erarbeitet

Die Einträge in Kapitel 3 stammen aus den KI-Sitzungen von Daniel. Jede Person arbeitet mit ihrem eigenen GitHub-Konto, deshalb ist in der Historie nachvollziehbar, wer welchen Teil erarbeitet hat.

| Person | Bereich | Beispiele aus der Historie |
|---|---|---|
| Daniel Maier | Arbeitsvorbereitung: Artikel und Arbeitspläne, Prüfmerkmale, Zertifikatsvorlagen, Aufträge, Arbeitsplätze. Datenmodell und Testdaten, Prototyp-Website, Fachkonzept, DV- und KI-Konzept | Kapitel 3 dieses Dokuments |
| Joss Wrede | Grundgerüst der Laravel-App mit Livewire, Docker-Umgebung, Werker-Terminal mit Messung, Werker-Zuordnung, Startseite des Meisters | „Laravel-Anwendung mit Livewire und Docker ergänzt“ (27.09.), „Add Docker development and worker certificate workflow“ (12.11.), „Update worker workflows and Meister overview“ (19.11.) |
| Luca Städing | Controlling: Nachkalkulation und Auswertung, Benutzerverwaltung | Überarbeitung der Seiten Nachkalkulation, Auswertung und Benutzer (14. bis 19.11.) |
