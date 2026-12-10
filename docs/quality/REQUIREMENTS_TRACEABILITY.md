# Vom Kriterium zum fachlichen Nachweis

Die [Bewertungsmatrix](ASSESSMENT_MATRIX.md) legt die Bewertungskriterien und ihren Status fest. Die [Funktionsbaseline](FUNCTIONAL_BASELINE.md) beschreibt Eingang und Sollverhalten. Die [Regressionsmatrix](REGRESSION_TEST_MATRIX.md) verbindet jede F-ID mit der Test-ID T derselben Nummer und den beobachteten Ergebnissen. Ein Test kann mehrere Bedingungen eines Anwendungsfalls prüfen. Diese Zuordnung verhindert, dass verschiedene Ansichten als derselbe Geschäftsprozess gezählt werden.

| Fachlicher Nachweis | Kriterium und Qualität | Stelle im Code | Datenbezug | Prüfweg |
|---|---|---|---|---|
| UC01 Anmeldung und Rollenziel | C01, C02, C08 · N02, N06 | FortifyServiceProvider::boot, Benutzer::startseite | benutzer, sessions | F001–F007, F059, F074 |
| UC02 Stammdaten und Plan | C02–C04, C08 · N01 | Arbeitsplaetze::speichern, Arbeitsplaene::positionHinzufuegen | arbeitsplatz, artikel, arbeitsplan_position | F008–F009 |
| UC03 Prüfpflicht festlegen | C03, C04, C08 · N12 | Zertifikate::fuerArtikel, Checkliste::anlegen | pruefmerkmal, pruefpunkt, zertifikatsart | F012–F015 |
| UC04 anlegen und freigeben | C01–C04, C08 · N01, N09 | Livewire/AuftragAnlegen::speichern, Actions/Fertigung/AuftragAnlegen::__invoke | fertigungsauftrag, arbeitsgang | F014–F016, F060, F075 |
| UC05 offener Auftragskopf | C02, C08 · N01, N09 | AuftragDetail::aenderungSpeichern, AuftragAendern::__invoke | fertigungsauftrag, auftrag_zertifikat | F017–F018, F075 |
| UC06 suchen und zuweisen | C01, C02, C08 · N02 | Auftraege::render, AuftragDetail::zuordnen, Arbeitsgang::hasPendingWorkFor | fertigungsauftrag, arbeitsgang_zuordnung | F019–F025, F076 |
| UC07 Arbeit buchen | C01–C03, C08 · N05 | Terminal::wechseln, Werkstatt::taetigkeitWechseln und unterbrechen | zeitbuchung, unterbrechung | F023–F025, F069 |
| UC08 messen und abschließen | C02–C04, C08 · N07 | Messung::speichern, Werkstatt::messenAbschliessen | arbeitsgang, pruefpunkt | F026–F029 |
| UC09 Meisterlage | C01, C02, C08 · N05, N08 | MeisterStartseite::render, Hallenansicht::render | v_hallenansicht, v_zertifikat_status | F030–F032, F069 |
| UC10 Zeitkorrektur | C02, C03, C08 · N01, N02 | Buchungskorrektur::korrigieren, nachtragen | zeitbuchung | F033–F034 |
| UC11 Zertifikatsfreigabe | C01–C03, C08 · N07 | Statuswechsel::zertifikatFreigeben, WerkszeugnisController::__invoke | auftrag_zertifikat, pruefpunkt | F031, F035, F072 |
| UC12 Kostenabschluss | C02, C03, C08 · N01 | Nachkalkulation::abschliessen, Statuswechsel::nachkalkulationAbschliessen | v_nachkalkulation_auftrag und -arbeitsgang, fertigungsauftrag | F036–F037, F073 |
| UC13 Export | C02, C08 · N11 | CsvExportController::__invoke, Kennzahlen | drei berichtsspezifische Sichten | F005, F039 |
| UC14 Erfahrungswerte | C02, C03, C08 · N12 | SollzeitUebernehmen, ArbeitsgangAendern | arbeitsplan_position, arbeitsplan_aenderung | F010–F011, F038 |
| UC15 Konten pflegen | C02, C08 · N02, N03 | Benutzerverwaltung::anlegen, aktivUmschalten, passwortSetzen | benutzer | F004, F040–F042 |

Die [N01–N12](../academic/FACHKONZEPT.md) definieren die Qualitätsziele und die noch nötigen manuellen Abnahmen. N03 verwendet zusätzlich die Inventar-, Konfigurations- und Lockfile-Prüfung. N04 verwendet F065 und die separate Rücksicherung. N08 verwendet die Zeitstichprobe. N10 verwendet den unabhängigen Aufbau, F043 und F064. Ein ausführbarer Nachweis steht im [Testbericht](TEST_REPORT.md).

**Weitere Softwarefunktionen.** F044–F047 behandeln Parser, Fehler und SQL-Beispiele. F048–F058 sowie F066–F068, F070 und F071 betreffen den separaten Prototyp. F061–F065 prüfen Navigation, Generator, Einstieg, Assets und Betrieb. Sie bleiben Teil der Gesamtbewertung des Verhaltens.

**Vortrag und Nachvollziehbarkeit.** C05 wird am Fachkonzept geprüft, C06 am [DV-Konzept](../academic/DV_KONZEPT.md) und seinem Bezug zu Code, C07 am [KI-Konzept](../academic/KI_KONZEPT.md) und den Originalbelegen. Für C09–C12 verbinden [Entwicklungsprozess](../academic/DEVELOPMENT_PROCESS.md), [Demo](../presentation/DEMO.md) und [Folien](../presentation/FA-Digital.pptx) die technisch belegten Abläufe mit dem noch zu haltenden Vortrag.

## Nummerierung der ursprünglichen Kursabgabe

Das ursprüngliche Word-Fachkonzept unter doku/ nennt zwölf Anwendungsfälle. Die UC-Nummern dieser Ausgabe beschreiben teils feinere Rollenabläufe. Die ursprüngliche Reihenfolge lässt sich unabhängig davon prüfen.

| Fall laut abgegebenem Fachkonzept | Beleg in der Anwendung / Matrix |
|---|---|
| 1 Arbeitsvorrat | F022, F025 |
| 2 Start und Fortsetzung | F023–F024 |
| 3 Unterbrechung mit Grund | F023, F025 |
| 4 Checkliste abarbeiten | F026–F029 |
| 5 Fertigmeldung | F026–F029 |
| 6 Zeiten nachtragen oder korrigieren | F033–F034 |
| 7 Hallenansicht | F030–F032, F069 |
| 8 Auftragsübersicht | F005, F019–F021. Das ursprüngliche Konzept sagt „alle Rollen“. Im vorgegebenen funktionsfähigen Stand darf der Werker ausschließlich seinen Arbeitsvorrat sehen. Die Änderung der Rollensicht wurde in der Projektkommunikation verlangt und in V3 erhalten. |
| 9 Zertifikat erstellen und freigeben | F014, F027–F031, F035, F072 |
| 10 Nachkalkulation | F036–F037, F073 |
| 11 Mehrere Aufträge auswerten | F038–F039 |
| 12 Benutzerverwaltung | F040–F041 |
