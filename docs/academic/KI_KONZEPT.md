# KI-Konzept · Belegte Arbeit und Prüfung

## Historischer Stand

Die überlieferte [Prompt-Dokumentation](../../doku/KI-Konzept_Prompt-Protokoll.md) nennt Claude Code und dokumentiert einen gekürzten Projektstart-Prompt vom 27.09.2026. Beschrieben werden Rollen, Fertigungszeiten und Kosten. Der damalige Vorschlag sah PHP ohne Framework vor. Das Git-Objekt f9b9eaf und die heutige Composer-Konfiguration belegen die spätere Laravel-Implementierung. Die Gründe für jeden Zwischenschritt und eine lückenlose Zuordnung einzelner Codezeilen zu Menschen oder Modellen lassen sich daraus nicht ableiten.

Im bereitgestellten Arbeitsdialog bat der Auftraggeber später unter anderem um Docker statt XAMPP, um Tätigkeiten mit Start/Pause/Fortsetzen und um einen eigenen Status „Messen“ für unvollständige Zertifikate. Die Entscheidung für Zeitknöpfe und eine neue Entwicklungsdatenbank ist im Dialog ausdrücklich beantwortet. Tests zu Werkstatt, Messung und Migrationen erlauben eine von diesen Aussagen unabhängige Prüfung der heutigen Funktionen. Private Gesprächsexporte und Zugangsdaten gehören nicht zur Abgabe.

## Diese Überarbeitung mit Codex

| Eingabe oder Präzisierung, sinngemäß | Antwort im Projekt | Wie der Vorschlag geprüft oder korrigiert wurde |
|---|---|---|
| Bestehendes System schützen und separat überarbeiten | V3 als neuer Geschwisterordner, Baseline-Kopie und Testdatenbanken | Datei-Inventare der geschützten Verzeichnisse und isolierte Startprüfung |
| Funktionsumfang einschließlich undokumentierter Wege erhalten | Register für Laravel, HTML-Prototyp, SQL und Betrieb, erweiterte automatisierte Prüfer | Identische Orakel auf Original und V3. Ein rein statischer Fund zählt nicht als bestanden. |
| PHP von der Eingabe bis SQL erklären | Rollenpfad, konkrete Livewire-Komponente, Fachaktion, Tabellen und Test in Lernleitfaden und DV-Konzept | `L-ORDER`, AuftragAnlegenTest und die tatsächlich registrierten Routen vergleichen |
| Technische Schwächen beheben und Wirkung prüfen | SQL-Kommentartrennung, gemeinsame Auftragsregeln, zugängliche Loginfehler, getrennte Tests und aktualisierte Lockfiles | Fachtests, SQL-Prüfer, Browser mit zwei Sitzungen, Build und Lockfile-Audits |
| Kritische Gegenprüfung statt automatischer Erfolgsannahme | Ursprünglicher HTTP-Test für die Fehleranzeige scheiterte auch in V3. Derselbe Browserweg funktionierte dort. | Authentifizierungsantwort separat prüfen, Fehlerzustand in der Blade-Ansicht kontrolliert rendern und den kompletten Redirect im Browser ausführen. |

Das System hat Quelltext gelesen, Änderungen vorgenommen, Testfälle und Dokumentation formuliert und Programme im isolierten Umfeld ausgeführt. Die fachlichen Bedingungen stammen aus vorhandener Software, Unterrichtsunterlagen und Teamentscheidungen. Die Testberichte belegen beobachtete Ergebnisse. Eine KI-Aussage allein ist kein Abnahmekriterium.

**Nutzen und Risiken.** Der Vergleich findet Abweichungen zwischen Präsentationsprototyp und echter Anwendung. Falsch angenommene Rollenrechte, zu breite Testbehauptungen und ein falsches Testziel könnten erheblichen Schaden verursachen. Die Gegenmaßnahmen sind Codeverweise, explizite Erwartungen, ein Datenbankwächter und die getrennte studentische Abnahme. Eine menschliche fachliche Schlussprüfung dieser Überarbeitung und die formale Einreichung sind offen.

Für weitere Iterationen jeweils Frage, erlaubte Dateien und Daten, erwartbares Verhalten, tatsächlich ausgeführte Befehle, Ergebnis und Entscheidung protokollieren. Personenbezogene Angaben minimieren. Teammitglieder tragen eigene geprüfte Beiträge persönlich nach.
