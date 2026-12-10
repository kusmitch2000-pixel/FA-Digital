# Entwicklungsstandard

**Verbindlich.** PHP folgt dem im Projekt eingecheckten Laravel-Pint-Preset. Composer verbindet den Namespace `App` über PSR-4 mit `laravel/app`. Neue Klassen erhalten einen eindeutigen englischen Namen, Methoden ein beschreibendes Verb in camelCase, private Variablen die Einheit bei Mengen oder Minuten. Deutscher Erklärungstext und deutsche Oberfläche bleiben konsistent. Die historischen Domänennamen sind für das Lesen im Glossar dokumentiert.

Datenbankspalten, SQL-Sichten, Routennamen, Livewire-Aktionsnamen, Blade-Bindings und JSON-Schlüssel in localStorage sind bestehende Schnittstellen. Eine Umbenennung betrifft Migrationen, gespeicherte Browserdaten, dynamische Aufrufe und Bookmarks. Bestehende Namen deshalb mit ihren Aufrufern erhalten. Neue interne Symbole wie `OrderHeaderRules::validationRules()` können unabhängig englisch heißen.

Validierung an der Formulargrenze, transaktionale Fachregeln in Actions, Rechte zusätzlich auf dem Server durchsetzen. Blade verwendet escaped Ausgaben mit doppelten geschweiften Klammern; Query Builder bzw. gebundene Parameter für Eingaben. `SqlSkript` verarbeitet ausschließlich versionierte SQL-Dateien. Tabellen und Spalten bleiben deutsch in snake_case. Eine korrigierte Zeitbuchung muss auditierbar bleiben.

HTML mit sinnvollen Überschriften, Formularbeschriftungen und erreichbaren Fehlermeldungen. Neue CSS-Regeln im vorhandenen Stylesheet gruppieren. Prototyp-JavaScript ist direkt im Browser ladbar und benötigt keinen Bundler. Für neue Funktionen benannte Handler mit einer klaren Eingabe und einem überprüfbaren Ergebnis bevorzugen. Hilfscode nur extrahieren, wenn die Aufrufer dieselbe Regel benötigen.

**Nachweis.** Pint prüft die tatsächliche Laravel-Konvention, PHPStan Stufe 7 prüft den konfigurierten PHP-Umfang. Beide Werkzeuge sowie PHPUnit laufen im Testcontainer. Bei Änderungen an SQL-Sichten die SQL-Beispiele, bei Interaktionen den Browserlauf wiederholen. Keine Behauptung vollständiger PSR-12- oder WCAG-Konformität aus diesen Prüfungen ableiten.

**Beispiel für fachliche Benennung.** Die Frage „Hat dieser Werker noch zu erledigende Arbeit an diesem Arbeitsgang?“ beantwortet Arbeitsgang::hasPendingWorkFor. Der aufrufende Bildschirm entscheidet über Berechtigung und Anzeige. Das Modell kennt die bestehenden Beziehungen zu Zeitbuchungen und Unterbrechungen. Dadurch kann die Regel unabhängig von der Position des Knopfs erklärt werden.
