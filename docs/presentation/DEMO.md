# Demonstration · Etwa zwölf Minuten

Die [Folienquelle mit Sprechtext](Folien.md) und die [PowerPoint-Datei](FA-Digital.pptx) sind vorbereitet. Die Gruppe entscheidet über Redeanteile, hält die Präsentation und reicht die freigegebene Fassung im Kurs ein.

| Zeit | Vorführung und gewünschte Beobachtung | Bereits technisch geprüft |
|---|---|---|
| 0–2 min | Einstieg, Geschäftsziel, früher Abgabestand und Entwicklungspfad erläutern. Lokale Loginseite und fünf Rollen zeigen. | C01, F001–F007 |
| 2–4 min | Als AV „Auftrag anlegen“ öffnen, Menge und Termin eingeben, Vorschau lesen, Entwurf speichern und im Detail freigeben. Die erzeugte Nummer verwenden. | L-ORDER, F014–F016 |
| 4–6 min | Im frischen lokalen Seed als „Drehen“ auf localhost anmelden. Meister im zweiten Fenster auf 127.0.0.1 anmelden. Im aktiven Auftrag erst Rüsten, dann Bearbeiten wählen. Nach jedem Wechsel in der Halle AP-40 lesen. | L-SESSIONS |
| 6–8 min | Auf der Meisterseite die Freigabebedingungen erläutern. Ein vorhandenes Werkszeugnis in der Druckansicht öffnen. Das Testverfahren zum Zustand „Messen“ mit TerminalTest zeigen. | F027–F031, L-PRINT |
| 8–10 min | Als Controlling FA-1001 auswählen. 799,67 € Istkosten anzeigen, anderen Auftrag wählen. In VS Code von der Ansicht zu Nachkalkulation::render und zur zugehörigen SQL-Sicht wechseln. | F036–F039, L-COST-SELECT |
| 10–12 min | Gemeinsame Feldregeln, Qualitätssicherung, KI-Einsatz und eigene Beiträge erläutern. Im Testbericht den Nachweis einer gewählten Fachfunktion auffinden. | F045, F074–F076, Bewertung C07–C12 |

Für die lokale Demo die [Installationsanleitung](../developer/INSTALLATION_GUIDE.md) befolgen und Projekte mit eigenen Beispieldaten verwenden. Der Browserfall erstellt einen Auftrag und ändert eine Tätigkeit im **Prüfstack**. Er eignet sich zum Proben, ohne Entwicklungsdaten zu verändern. Für eine erneute deterministische Prüfung zuerst die PHPUnit-Suite im Prüfstack ausführen, anschließend SQL- und Browserprüfung wie im [Testbericht](../quality/TEST_REPORT.md). Bei fehlendem Beamer oder fehlendem Netz stehen Präsentationsdatei und lokale Nachweise zur Verfügung. Ein offline gezeigtes Testprotokoll als solches benennen.
