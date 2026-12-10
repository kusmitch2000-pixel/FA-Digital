---
title: "FA-Digital"
subtitle: "Vom Fertigungsauftrag zur geprüften Nachkalkulation"
lang: de-DE
---

## Wofür die Werkstatt gemeinsame Daten braucht

- Die AV plant Menge, Reihenfolge, Zeiten und geforderte Prüfungen.
- Der Werker erfasst am konkreten Arbeitsgang, was tatsächlich passiert.
- Meister und Controlling benötigen denselben Stand für Freigabe und Kosten.

::: notes
Mit einer Frage beginnen. Wie erfährt der Meister, dass die Drehmaschine gerade auf Material wartet? In der Demo folgt die Antwort aus einer Zeitbuchung und dem Unterbrechungsgrund. Die Datenbank gehört zur jeweiligen Installation.
:::

## Wie aus der Abgabe eine prüfbare Anwendung wurde

1. Fachkonzept, SQL-Modell und klickbare Oberfläche als ursprüngliche Abgabe.
2. Laravel, Livewire und Docker als funktionale Ausgangsbasis.
3. Isolierter Vergleich, gezielte Änderungen, wiederholte fachliche Prüfung.

::: notes
Das Bewertungsraster nennt 40 von 100 Punkten für den früheren Abgabestand. Die PHP-Anwendung auf dem untersuchten Commit 65b12e4 enthält bereits Fachlogik. Einen eventuell anderen Grund der damaligen Bewertung können wir nicht aus Git ableiten. Aus Module HAW übernehmen wir die Idee, Konzept, Code, Tests und Präsentation sichtbar zu verbinden.
:::

## Wo ein Klick verarbeitet wird

![Requestpfad mit Beispieldateien](../diagrams/request.png){width=90%}

::: notes
Die AV klickt auf Speichern. Livewire ruft speichern auf. Die gemeinsame Eingaberegel prüft Menge und Termin. Die Action läuft in einer SQL-Transaktion. Bei Erfolg liefert das Auftragsdetail die sichtbare Bestätigung. Apache veröffentlicht nur den public-Ordner. Der reguläre Betrieb benötigt zwei Container, Node läuft bei Bedarf.
:::

## Warum der Auftrag eine Kopie des Plans braucht

- Ein Artikel enthält Planpositionen und Prüfmerkmale.
- Der neue Auftrag erhält eigene Arbeitsgänge, Sätze und Prüfpunkte.
- Zeitbuchungen und Ergebnisse beziehen sich auf diese Auftragskopie.

::: notes
Im SQL-Beispiel und in AuftragAnlegenTest: 30 Minuten Rüsten plus 60 Teile mal 4 Minuten ergeben 270 Minuten. Der damalige Satz beträgt 85 Euro je Stunde. Ein später geänderter Stammsatz darf die Kalkulationsgrundlage dieses Auftrags nicht verändern. Im DV-Konzept die Beziehungen oder im Datenmodell das vollständige ER-Diagramm zeigen.
:::

## Live zeigen · Werker und Meister

1. „Drehen“ öffnet den aktiven Auftrag auf localhost.
2. Zwischen Rüsten und Bearbeiten wechseln.
3. Der Meister sieht am Platz AP-40 den geänderten Zustand.

::: notes
Zwei normale Browserfenster mit verschiedenen lokalen Hostnamen verwenden. Das zweite Fenster öffnet 127.0.0.1. Die getrennten Cookies halten beide Rollen angemeldet. In beiden Fällen greift dieselbe Webanwendung auf dieselbe Datenbank zu. Browserfall L-SESSIONS prüft genau diese Abfolge.
:::

## Messen, Freigeben und Nachkalkulieren

- Bei Prüfpflicht bleibt unvollständige Arbeit im Zustand „Messen“.
- Der Meister gibt das Werkszeugnis bei erfüllten Bedingungen frei.
- Controlling vergleicht Soll und Ist. Beispiel FA-1001 hat 799,67 € Istkosten.

::: notes
Das Ende einer Zeitbuchung bedeutet noch keine Zertifikatsfreigabe. TerminalTest prüft auch den Weg mit fehlenden Prüfpunkten. Die Zertifikatsdruckansicht wird als HTML geliefert und im Browser als PDF gerendert. Am Beispiel FA-1001 die zugrunde liegende SQL-Sicht zeigen.
:::

## Was die Überarbeitung geändert hat

- Ein gemeinsamer Satz von Regeln für Auftragsmenge und Liefertermin.
- Expliziter Zuordnungsschutz, eine SQL-Parserkorrektur und verständliche Formularfehler.
- Eigene Testdatenbank, aktuelles Lockfile und überprüfte Rücksicherung.

::: notes
Drei Abnahmekriterien erläutern. 100001 überschreitet die Mengengrenze. Eine offene Unterbrechung bindet den Werker weiter an den Arbeitsgang. Ein abgelehnter Login verknüpft Meldung und Feld maschinenlesbar. Die Fachwirkung wird jeweils aus einem Test abgelesen.
:::

## Wie die Nachweise entstehen

- 60 ursprüngliche PHPUnit-Fälle waren in der Baseline erfolgreich.
- Ergänzte Prüffälle machen zwei frühere Schwächen sichtbar.
- Vergleich von SQL-Inhalten, echter Browserbedienung und Wiederanlauf ergänzt PHP-Tests.

::: notes
Im Testbericht die unterschiedlichen Nenner erklären. Eine Funktions-ID kann mehrere Prüfungen brauchen. Ein grüner Test deckt nicht jede Zeile oder jede Eingabekombination ab. Beispiel: Ein Dump ließ sich zuerst ohne den richtigen Besitzer der Sichten nicht wiederherstellen. Der korrigierte Zielaufbau wurde erneut geprüft.
:::

## KI-Unterstützung und Eigenanteil

- Früher Projektstart durch gekürztes Prompt-Protokoll belegt.
- Codex unterstützte Analyse, Änderungen, Testausführung und Dokumentation.
- Git belegt konkrete Beiträge. Persönliche Verantwortlichkeiten bestätigt das Team.

::: notes
Daniel kann auf Originalcommits zur AV und Abgabeübersicht verweisen. Für Joss sind Laravel- und Docker-Commits belegt. Luca-wing erscheint an Änderungen an Nachkalkulation, Auswertung und Benutzeransicht. Die Zuordnung zu Luca ist persönlich zu bestätigen. Test- und Präsentationsanteile erst nach tatsächlicher Beteiligung festhalten.
:::

## Was vor der Abgabe noch zählt

- Vorführung mit frischen Beispieldaten proben.
- Persönliche Beiträge, Plattformgrenzen und offene Praxisprüfung erläutern.
- Unterlagen im Kurs einreichen und die Eingangsbestätigung sichern.

::: notes
Die maßgebliche Bewertungsmatrix enthält alle zwölf Kriterien. Es wird keine neue Note vorweggenommen. Nach dem Vortrag die tatsächlich gezeigten Abläufe und den Einreichungsbeleg ergänzen. Rückfragen mit der Funktionsreferenz am Beispiel einer Route, einer Fachregel und einer Datenbanksicht beantworten.
:::
