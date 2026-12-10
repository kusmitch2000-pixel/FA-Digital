# Prüfstrategie vor dem Eingriff

Ausgangspunkt ist Commit `65b12e4` mit dem tatsächlich ausgecheckten Quelltext. Daten und private Übergabedateien des laufenden Systems werden nicht benötigt. Der Originalstand läuft als temporäre Kopie im Compose-Projekt `fa-master-baseline`. Die neue Fassung verwendet `fa-master-v3` zur Entwicklung und `fa-master-v3-tests` zur Prüfung.

1. Beide Implementierungen mit ihren Lockfiles, eigenem Schlüssel, eigenem Netzwerk, frischen Seed-Daten und MariaDB 11.8 starten. PHPUnit setzt ausschließlich die Testdaten zurück.
2. Bestehende PHPUnit-Fälle zunächst im Ausgangsstand ausführen. Dieselben ergänzenden Testdateien gegen beide Versionen verwenden. Fehlende Erwartungen am Original vor einer Korrektur festhalten.
3. In Chrome ein neues Profil für jeden Durchlauf nutzen. Prototyp über einen temporären lokalen HTTP-Server öffnen. Die Laravel-Tests bedienen Formulare und Livewire-Aktionen an der Testinstanz. Zwei Hostnamen erlauben getrennte Sitzungen. Keine externen Formulare absenden.
4. Tabelleninhalte vor und nach den acht SQL-Transaktionen vergleichen. Beim Neustart Nummer, Menge und Status der Aufträge vergleichen. Generierte Schlüssel, Sitzungswerte, Laufzeiten und absolute Daten sind keine Vergleichskriterien.
5. PHP-Syntax, Pint, PHPStan, Composer-Plattform, npm-Lockfile, Vite-Build, JS-Syntax und HTTP-Auslieferung prüfen. Negative Eingaben, abgewiesene Rollen, falsche Datenbank und unvollständige Messung gezielt prüfen.
6. Bei jeder Änderung den betroffenen Fall, dann die größere Suite wiederholen. Fehlgeschlagene Vorläufe und ihre Ursache behalten. Bestanden ist ein Verhalten erst nach beobachtetem Ergebnis. Die Prüffälle belegen keine vollständige Zeilenabdeckung, allgemeine Sicherheit oder formale Hochschulbewertung.
