# Prüfbericht · FA-Digital V3

**Ergebnis vom 10.12.2026.** Alle 76 inventarisierten Verhaltensweisen erfüllen in V3 die in der [Matrix](REGRESSION_TEST_MATRIX.md) definierten Prüfkriterien. Im Original erfüllen 74 diese Kriterien. Zwei Originalbefunde wurden korrigiert. Es wurde kein Funktionsverlust in den verglichenen Fällen beobachtet.

## Was gezählt wurde

| Verfahren | Isoliertes Original | Unabhängige V3 |
|---|---:|---:|
| Unverändert vorhandene PHPUnit-Suite, erster Lauf | 60/60 bestanden, 601 Assertions | dieselben 60 im Gesamtlauf enthalten |
| Erweiterte PHPUnit-Suite, 3 Unit- und 67 Feature-Fälle | 68/70 bestanden, 2 fehlgeschlagen, 688 Assertions | **70/70**, 691 Assertions |
| Chrome mit neuem Profil, Prototyp und Laravel | 27/28 bestanden, 1 fehlgeschlagen | **28/28** |
| Zwei SQL-Skriptfälle | 2/2 | 2/2 |
| Vier gemeinsame Betriebsfälle (Generator, Assets, Persistenz, Feedbackziel) | 4/4 | 4/4 |
| Rücksicherung in zusätzliche, leere MariaDB | kein gepaarter Originalfall | 1/1 nach Korrektur des Zielaufbaus |

**Funktionale Verifikation** = Anzahl grüner Funktions-IDs / alle 76 identifizierten IDs. Baseline 74/76 = 97,4 %, V3 76/76 = **100 % des beschriebenen Inventars**. Dies schließt die zusätzliche Qualitätsanforderung F074 ein. Es gibt 0 gesperrte bzw. ungeprüfte IDs innerhalb dieser Matrix. Sie beschreibt beobachtbare Fähigkeiten auf verknüpften Testebenen, keine Behauptung über jede Eingabekombination oder jede Oberfläche in allen Browsern.

**Ausgeführte Testfälle.** 104 verschiedene gepaarte ausführbare Fälle je Stand = 70 + 28 + 2 + 4. Original 101/104 (97,1 %), V3 104/104 (100 %). Die einmalige zusätzliche Restore-Prüfung erhöht den V3-Katalog auf 105 definierte und ausgeführte Fälle, davon 105 im abschließenden Lauf bestanden, 0 fehlgeschlagen, 0 blockiert und 0 unausgeführt. Die 60 Originalfälle, gezielten Wiederholungen (11 und 3 Fälle), 76 Matrixzeilen, Assertions und einzelne SQL-Anweisungen werden nicht noch einmal zum Nenner addiert. Die darunter genannten Werkzeugprüfungen und offenen manuellen Abnahmen haben einen eigenen Status. Sourcecode-/Zeilenabdeckung wurde nicht erhoben. Eine akademische Note kann aus keinem dieser Werte abgeleitet werden.

## Umgebung und Vergleichbarkeit

macOS 26.7.3 auf Apple Silicon, Container linux/arm64, Compose 5.5.1, PHP 8.4.27 mit Apache, Composer 2.11.3, MariaDB 11.8.9, PHPUnit 12.5.36, Node 22 mit npm 10.9.9 und Chrome 158.0.8127.108 über DevTools mit einem frischen Profil. B lief mit Laravel 13.33 und Livewire 4.4.6, V3 mit Laravel 13.46 und Livewire 4.4.12. Entsprechende Lockfiles fixieren die Paketstände. Der statische Prototyp verwendet einen separaten flüchtigen HTTP-Server. Eine Browserprüfung bedient zwei reale Sessions über localhost und 127.0.0.1. Die Testfälle erzeugen ausschließlich synthetische Daten.

Die Watcher-Funktion von Vite wurde nicht in allen Hostumgebungen erprobt. Das Vite-Fontplugin meldete beim Build, dass die optionale Optimierung von Ersatzschriften ohne das Zusatzpaket fontaine entfällt. Schriftdateien und Webseiten wurden erfolgreich ausgeliefert.

B lief als separate Kopie des Commits 65b12e4. Nur Prüfdateien wurden in die Kopie gelegt. Entwicklungscontainer oder Daten des Originalprojekts waren keine Testziele. Beide Stände verwenden dasselbe Schema, dieselben fachlichen Seed-Inhalte und dieselben Testskripte. Feature-Tests nutzen RefreshDatabase und Transaktionen. Relative Zeitpunkte, Session-IDs, Hash-Salze, generierte Auftragsnummern und Asset-Dateinamen werden nach ihrer Bedeutung geprüft. In der Browserprüfung soll z. B. das erstellte Detail erscheinen, die konkrete Nummer darf variieren. Die originalgetreue Baseline-Webumgebung war local mit Debug, der V3-Prüfserver verwendet testing ohne Debug. Die Tests zur Sichtbarkeit der lokalen Beispielkonten prüfen beide Umgebungsfälle ausdrücklich.

## Wesentliche Beobachtungen

- B und V3: Gast, fünf Rollen, Autorisierungsfehler, Freigabe und Storno, korrekte und falsche Mengen, geschlossene/offene Zeitintervalle, Notizen, Messstatus, Zertifikat, Kalkulation und CSV. Beispiele und Testmethoden in der Matrix. F075 prüft 1, 100000 und 100001 bei Anlage oder Änderung, F076 die doppelte Zuordnung und Rücknahme vor Arbeitsbeginn.
- B: Das Entfernen eines Blockkommentars verband benachbarte SQL-Wörter. V3 erhält die Wortgrenze. Ein abgelehnter Login zeigte im Original den Fehler ohne maschinenlesbaren Feldbezug. In V3 schlagen Authentifizierungsversuche weiterhin fehl, die Meldung ist jetzt dem richtigen Feld zugeordnet. Zwei PHP-Prüfungen und ein Browserfall unterscheiden die Versionen.
- Früher Prüfversuch: Der simulierte zweite HTTP-Request trug die Feldfehler nicht zuverlässig in die gerenderte Ansicht. Authentifizierungsantwort und Blade-Rendering wurden getrennt geprüft. Der echte Browser behält zusätzlich den vollständigen Redirect. Die früheren Fehlermeldungen sind gekürzt erhalten. Der Test wurde nicht als erfolgreich gezählt, solange er fehlschlug.
- SQL: 20 Leseanweisungen sowie 67 Anweisungen mit acht Rollbacks. Vorher und nachher identischer Inhalt aller 14 ursprünglichen Fachtabellen. Feature-Tests prüfen Anlage, Lesen, Änderung, Löschung sowie Kopien, Datenbankbeziehungen und Schutz ungültiger Korrekturen. Zwei Sitzungen sahen denselben Wechsel an AP-40. Der HTTP-Browser erstellte außerdem einen Arbeitsplatz und eine Zertifikatsvorlage und bestätigte beide durch erneutes Laden. Eine allgemeine Aussage über konkurrierende Schreiblast bleibt offen.
- Neustart: 11 Auftragsnummern mit Status und Menge waren im Prüfstack nach Stop/Start identisch. Im separaten Restore-Ziel waren dieselben 11 Zeilen identisch und eine darauf aufbauende Kalkulationssicht lesbar. Ein fehlender View-Definer war die Ursache der ersten fehlgeschlagenen Rücksicherungsprobe.
- Kritische technische Gegenproben: Falsches Testschema beendet die Prüfinitialisierung vor RefreshDatabase (erwarteter Exit 2). Unerreichbarer DB-Endpunkt beendet migrate:status kontrolliert (erwarteter Exit 1). Composer-Validierung, Plattformcheck, PHP-Syntax, PHPStan Stufe 7, Pint, JS-Syntax, npm ci, Vite-Build und Compose-Konfiguration waren erfolgreich. Die zehn Manifest-Einträge wurden byteweise per HTTP geprüft. Die Wahl der Druckausgabe wurde mit echtem Chrome-PDF geprüft.
- Neuinstallation: eigene leere Entwicklungsvolumes, Image gebaut, Composer installiert, sieben Migrationen und Seed (10 Startaufträge). Login und /up antworteten 200, MariaDB healthy. Kein Bezug auf geschützte Quellverzeichnisse in den Container-Mounts. Der geprüfte Teststand umfasst nach Browseranlage einen weiteren Auftrag.
- Sicherheitsprüfung: Vorher 75 Composer-Hinweise für 14 Pakete, npm meldete 12 betroffene Pakete (4 mittel, 3 hoch, 5 kritisch). Beide Lockfile-Audits melden nach kompatiblen Aktualisierungen 0 bekannte Befunde. Die Webanmeldung kontrolliert aktiv und Passworthash, Fortify begrenzt Versuche, Webformulare verwenden CSRF, die Fachrechte werden auch serverseitig kontrolliert. Gebundene SQL-Parameter und Blade-Escaping wurden im Auftragsweg gelesen. Raw-SQL für die Initialisierung setzt vertrauenswürdige Projektdateien voraus. Risikostichprobe, kein Penetrationstest oder Nachweis allgemeiner Sicherheit. Bei externen Daten sind u. a. Tabellenkalkulations-Import und Prototyp-Browserspeicher gesondert zu beurteilen.
- Zeitstichprobe: 3 Aufwärmanfragen und 20 serielle Abrufe der Loginseite je Instanz. B Median 8,57 ms, p95 14,43 ms. V3 Median 7,89 ms, p95 15,17 ms. Abweichende Debug-/Loginumgebung und kleiner Seed begrenzen den Vergleich. Keine gesicherte Leistungssteigerung. [Rohwerte](evidence/http-sample.txt)

## Tests wiederholen

Einmal die .env der V3 gemäß [Installation](../developer/INSTALLATION_GUIDE.md) einrichten. Im Verzeichnis laravel aufrufen. Der Teststack ist eigenständig, sein Projektname steht in compose.test.yaml. PHPUnit kann die **Prüftabellen ersetzen**.

```sh
dc() { docker compose -f compose.yaml -f compose.test.yaml "$@"; }
dc config --quiet
dc up -d --wait --build
dc exec -T app composer install --no-interaction
dc run --rm node ci --no-fund --no-audit
dc run --rm node run build
dc exec -T app vendor/bin/phpunit --colors=never
dc exec -T app php tests/Tools/database_examples.php
dc exec -T app vendor/bin/pint --test
dc exec -T app vendor/bin/phpstan analyse --no-progress --memory-limit=512M
dc exec -T app composer validate --no-check-publish
dc exec -T app composer check-platform-reqs
dc exec -T app composer audit --locked
dc run --rm node audit
```

Der Browserlauf benötigt zusätzlich Chrome/Chromium, Python 3 und websocket-client. Bei einer frischen Python-Umgebung aus der Projektwurzel `python3 -m venv .venv-qa`, dann `.venv-qa/bin/pip install -r qa/requirements.txt` und für die folgenden Python-Befehle den Interpreter dieser Umgebung benutzen. Auf Windows in WSL arbeiten und CHROME_BIN bei Bedarf auf ein dort lauffähiges Chromium setzen. Der folgende Ablauf greift auf den separaten Port 18332 zu. PHPUnit vor dem Browserlauf stellt die definierte Ausgangslage her. Die Entwicklungsseite auf 18330 bleibt unabhängig.

```sh
cd ..
python3 qa/browser_check.py prototyp --app http://localhost:18332
python3 qa/check_operations.py generator
python3 qa/check_operations.py assets
python3 qa/check_operations.py persistence
python3 qa/check_operations.py restore
python3 qa/check_operations.py feedback
cd laravel
dc stop
```

Weitere ausgeführte Befehle und die genaue Baseline-Wiederholung stehen im [Prüfprotokoll](REPRODUCTION.md). [Original-JUnit](evidence/baseline-expanded.xml) · [V3-JUnit](evidence/optimized-expanded.xml) · [Browser vorher](evidence/baseline-browser.txt) · [Browser nachher](evidence/optimized-browser.txt) · [Neuinstallation](evidence/clean-install.txt) · [Rücksicherung](evidence/optimized-restore.txt).

## Noch manuell zu prüfen

Bedienung mit Screenreader und Menschen an einem echten Werkerplatz, reales Papier-/Excel-Ergebnis, Installation auf Windows/WSL2, Linux und Intel-Mac sowie Wiederherstellung eines betrieblichen Backups mit realen Anforderungen. Die Datenträgerprobe lief ausschließlich mit synthetischen Testdaten. Die Lehrveranstaltung muss Beiträge, Vortrag und Einreichung bestätigen.
