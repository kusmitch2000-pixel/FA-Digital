# Änderungen in der unabhängigen V3

Ausgangsstand ist FA-Digital-docker bei Commit 65b12e4. Die vorhandene V2 blieb erhalten. Code, SQL-Abgabe, Prototyp, vorhandene Dokumente und Tests wurden aus dem Original in ein selbständiges Repository übernommen.

- Getrennte Entwicklungs- und Testdienste, lokale Cookies, Datenträger und Schutz vor einem falschen Datenbankziel. Debugdetails sind standardmäßig aus.
- Auftrag anlegen und bearbeiten verwenden dieselben Eingabegrenzen. SQL-Blockkommentare behalten die Wortgrenze. Formularfehler auf der Loginseite sind dem Feld maschinenlesbar zugeordnet.
- Kompatible PHP-Pakete aktualisiert und Frontend mit bereits vorhandenem Vite gebaut. Composer- und npm-Lockfiles sowie Build und Auslieferung überprüft.
- Browser-, SQL-, Grenzwert-, Integritäts- und Wiederanlaufprüfungen ergänzt. Zu jedem inventarisierten Verhalten gibt es einen direkten Vorher-/Nachher-Befund.
- Deutsche Lernunterlagen, technische Entscheidungen, drei Konzepte, Bewertung, Quellenregister und Präsentationsmaterial ergänzt. Studentische Schritte und verbleibende Grenzen stehen im Schlussaudit.

Die Entzugsentscheidung für einen Werker nutzt die vorhandenen Beziehungen des Arbeitsgangs. Die Anzeige eines laufenden Zeitbelegs verwendet gewöhnliches Blade-Markup. Das zusätzliche Prüfbau-Volume trennt die erzeugten Frontend-Dateien der Entwicklung und des Testservers.
