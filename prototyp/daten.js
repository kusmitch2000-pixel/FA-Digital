// =====================================================================
// daten.js – Beispieldaten des Prototyps
// =====================================================================
// Dieselben Daten wie in datenbank/02_testdaten.sql (Laravel-App).
// Hier stehen nur Daten, keine Funktionen. Was der Besucher ändert, speichert
// gemeinsam.js im Browser (localStorage). Die Beispieldaten hier bleiben unverändert.
//
// Eingebunden von allen Seiten mit eigenem Skript: artikel, zertifikate, auftrag-anlegen,
// auftraege, arbeitsplaetze, auftrag-detail, nachkalkulation, auswertung und benutzer

// ----- Stationen -----
// Reihenfolge des Fertigungsflusses: vom Blech bis zum Versand.
// Danach sortiert sich jeder Arbeitsplan (siehe nachAblaufSortiert in gemeinsam.js).
const STATIONSFOLGE = ["Auslasern", "Umformen", "Bearbeitung", "Zerspanung", "Lackierung", "Versand"];

// ----- Arbeitsplätze -----
// station = zu welcher Station der Arbeitsplatz gehört
// ablauf = nur in der Zerspanung: Drehen oder Fräsen (erst wird gedreht, dann gefräst)
// stundensatz = Euro pro Stunde, damit rechnen die Soll-Kosten
const ARBEITSPLAETZE_BEISPIEL = [
  { nummer: "AP-10", bezeichnung: "Laserschneidanlage", station: "Auslasern", kostenstelle: "4100", stundensatz: 110, aktiv: true },
  { nummer: "AP-20", bezeichnung: "Abkantpresse", station: "Umformen", kostenstelle: "4200", stundensatz: 75, aktiv: true },
  { nummer: "AP-30", bezeichnung: "Schweißplatz", station: "Bearbeitung", kostenstelle: "4300", stundensatz: 65, aktiv: true },
  { nummer: "AP-40", bezeichnung: "CNC-Drehmaschine", station: "Zerspanung", ablauf: "Drehen", kostenstelle: "4400", stundensatz: 85, aktiv: true },
  { nummer: "AP-50", bezeichnung: "CNC-Fräsmaschine", station: "Zerspanung", ablauf: "Fräsen", kostenstelle: "4500", stundensatz: 95, aktiv: true },
  { nummer: "AP-60", bezeichnung: "Lackieranlage", station: "Lackierung", kostenstelle: "4600", stundensatz: 70, aktiv: true },
  { nummer: "AP-70", bezeichnung: "Versandplatz", station: "Versand", kostenstelle: "4700", stundensatz: 40, aktiv: true },
  { nummer: "AP-90", bezeichnung: "Konventionelle Drehmaschine", station: "Zerspanung", ablauf: "Drehen", kostenstelle: "4410", stundensatz: 60, aktiv: false },
];

// ----- Knöpfe „+ Station“ auf artikel.html -----
// Je Station ein Vorschlag für einen neuen Arbeitsschritt: Name und Arbeitsplatz
const STATIONEN = [
  { station: "Auslasern", arbeitsgang: "Auslasern", arbeitsplatz: "AP-10" },
  { station: "Umformen", arbeitsgang: "Kanten", arbeitsplatz: "AP-20" },
  { station: "Bearbeitung", arbeitsgang: "Schweißen", arbeitsplatz: "AP-30" },
  { station: "Zerspanung", arbeitsgang: "Fräsen", arbeitsplatz: "AP-50" },
  { station: "Lackierung", arbeitsgang: "Lackieren", arbeitsplatz: "AP-60" },
  { station: "Versand", arbeitsgang: "Verpacken und versenden", arbeitsplatz: "AP-70" },
];

// ----- Artikel mit Arbeitsplan -----
// art = Verkleidungsteil oder Zerspanteil, rohteil = Ausgangsmaterial
// plan = Arbeitsschritte mit Arbeitsplatz, Rüstzeit (min je Auftrag) und Stückzeit (min je Stück)
// pruefmerkmale = was der Werker bei diesem Schritt immer prüft
const ARTIKEL_BEISPIEL = [
  {
    nummer: "V-410", bezeichnung: "Seitenverkleidung Fräszentrum", art: "Verkleidungsteil",
    rohteil: "Blech DC01, 2 mm", aktiv: true,
    plan: [
      { arbeitsgang: "Auslasern", arbeitsplatz: "AP-10", ruestzeit: 15, stueckzeit: 2.5 },
      { arbeitsgang: "Kanten", arbeitsplatz: "AP-20", ruestzeit: 20, stueckzeit: 3,
        pruefmerkmale: [{ bezeichnung: "Kantwinkel 90° ±1°", art: "messwert", soll: 90, unten: 89, oben: 91, einheit: "°" }] },
      { arbeitsgang: "Lackieren", arbeitsplatz: "AP-60", ruestzeit: 25, stueckzeit: 4,
        pruefmerkmale: [{ bezeichnung: "Sichtprüfung Lackoberfläche", art: "sichtpruefung", soll: null, unten: null, oben: null, einheit: "" }] },
      { arbeitsgang: "Verpacken und versenden", arbeitsplatz: "AP-70", ruestzeit: 10, stueckzeit: 0.5 },
    ],
  },
  {
    nummer: "V-420", bezeichnung: "Späneschutzwanne", art: "Verkleidungsteil",
    rohteil: "Blech 1.4301, 3 mm", aktiv: true,
    plan: [
      { arbeitsgang: "Auslasern", arbeitsplatz: "AP-10", ruestzeit: 15, stueckzeit: 3 },
      { arbeitsgang: "Kanten zur Wanne", arbeitsplatz: "AP-20", ruestzeit: 25, stueckzeit: 6,
        pruefmerkmale: [{ bezeichnung: "Innenmaß Wanne 600 ±1", art: "messwert", soll: 600, unten: 599, oben: 601, einheit: "mm" }] },
      { arbeitsgang: "Ecken verschweißen", arbeitsplatz: "AP-30", ruestzeit: 20, stueckzeit: 12,
        pruefmerkmale: [{ bezeichnung: "Sichtprüfung Schweißnähte", art: "sichtpruefung", soll: null, unten: null, oben: null, einheit: "" }] },
      { arbeitsgang: "Lackieren", arbeitsplatz: "AP-60", ruestzeit: 25, stueckzeit: 5 },
      { arbeitsgang: "Verpacken und versenden", arbeitsplatz: "AP-70", ruestzeit: 10, stueckzeit: 1 },
    ],
  },
  {
    nummer: "V-430", bezeichnung: "Schutztür mit Sichtfenster", art: "Verkleidungsteil",
    rohteil: "Blech DC01, 2 mm", aktiv: true,
    plan: [
      { arbeitsgang: "Auslasern", arbeitsplatz: "AP-10", ruestzeit: 15, stueckzeit: 4 },
      { arbeitsgang: "Kanten", arbeitsplatz: "AP-20", ruestzeit: 20, stueckzeit: 5,
        pruefmerkmale: [{ bezeichnung: "Kantwinkel 90° ±1°", art: "messwert", soll: 90, unten: 89, oben: 91, einheit: "°" }] },
      { arbeitsgang: "Scharniere anschweißen", arbeitsplatz: "AP-30", ruestzeit: 15, stueckzeit: 8 },
      { arbeitsgang: "Fenstersitz fräsen", arbeitsplatz: "AP-50", ruestzeit: 30, stueckzeit: 6,
        pruefmerkmale: [{ bezeichnung: "Tiefe Fenstersitz 5 ±0,1", art: "messwert", soll: 5, unten: 4.9, oben: 5.1, einheit: "mm" }] },
      { arbeitsgang: "Lackieren", arbeitsplatz: "AP-60", ruestzeit: 25, stueckzeit: 5 },
      { arbeitsgang: "Verpacken und versenden", arbeitsplatz: "AP-70", ruestzeit: 10, stueckzeit: 1 },
    ],
  },
  {
    nummer: "F-310", bezeichnung: "Flansch DN80", art: "Zerspanteil",
    rohteil: "Blech S235, 20 mm", aktiv: true,
    plan: [
      { arbeitsgang: "Ronde auslasern", arbeitsplatz: "AP-10", ruestzeit: 10, stueckzeit: 2 },
      { arbeitsgang: "Drehen", arbeitsplatz: "AP-40", ruestzeit: 25, stueckzeit: 3,
        pruefmerkmale: [{ bezeichnung: "Außendurchmesser Ø200 ±0,1", art: "messwert", soll: 200, unten: 199.9, oben: 200.1, einheit: "mm" }] },
      { arbeitsgang: "Lochkreis fräsen", arbeitsplatz: "AP-50", ruestzeit: 40, stueckzeit: 5,
        pruefmerkmale: [{ bezeichnung: "Lochkreis Ø160 ±0,05", art: "messwert", soll: 160, unten: 159.95, oben: 160.05, einheit: "mm" }] },
      { arbeitsgang: "Verpacken und versenden", arbeitsplatz: "AP-70", ruestzeit: 10, stueckzeit: 0.5 },
    ],
  },
  {
    nummer: "W-200", bezeichnung: "Antriebswelle Ø40", art: "Zerspanteil",
    rohteil: "Rundstahl Ø45, auf Länge", aktiv: true,
    plan: [
      { arbeitsgang: "Drehen", arbeitsplatz: "AP-40", ruestzeit: 30, stueckzeit: 4,
        pruefmerkmale: [{ bezeichnung: "Durchmesser Lagersitz Ø40 h6", art: "messwert", soll: 40, unten: 39.984, oben: 40, einheit: "mm" }, { bezeichnung: "Gesamtlänge 250 ±0,2", art: "messwert", soll: 250, unten: 249.8, oben: 250.2, einheit: "mm" }] },
      { arbeitsgang: "Passfedernut fräsen", arbeitsplatz: "AP-50", ruestzeit: 20, stueckzeit: 2,
        pruefmerkmale: [{ bezeichnung: "Nutbreite 12 ±0,05", art: "messwert", soll: 12, unten: 11.95, oben: 12.05, einheit: "mm" }] },
      { arbeitsgang: "Verpacken und versenden", arbeitsplatz: "AP-70", ruestzeit: 10, stueckzeit: 0.5 },
    ],
  },
];

// ----- Zertifikate -----
// Nach DIN EN 10204 (herkunft „DIN EN 10204“) und eigene der Arbeitsvorbereitung (herkunft „eigenes“).
// artikel leer = gilt für alle Artikel. Die Prüfmerkmale kommen bei Aufträgen mit diesem
// Zertifikat zusätzlich in die Checkliste des Arbeitsgangs (ag = AG-Nummer im Arbeitsplan).
const ZERTIFIKATE_BEISPIEL = [
  {
    kuerzel: "2.1", bezeichnung: "Werksbescheinigung 2.1", herkunft: "DIN EN 10204", artikel: [],
    beschreibung: "Bestätigung, dass die Lieferung der Bestellung entspricht, ohne Prüfergebnisse", merkmale: [],
  },
  {
    kuerzel: "2.2", bezeichnung: "Werkszeugnis 2.2", herkunft: "DIN EN 10204", artikel: ["F-310", "W-200"],
    beschreibung: "Bestätigung mit Ergebnissen nichtspezifischer Prüfungen",
    merkmale: [
      { artikel: "F-310", ag: 20, bezeichnung: "Planlauf Dichtfläche", art: "messwert", soll: 0, unten: 0, oben: 0.05, einheit: "mm" },
      { artikel: "W-200", ag: 10, bezeichnung: "Rundlauf Lagersitz", art: "messwert", soll: 0, unten: 0, oben: 0.02, einheit: "mm" },
      { artikel: "W-200", ag: 10, bezeichnung: "Rauheit Lagersitz Ra", art: "messwert", soll: 0.4, unten: 0, oben: 0.8, einheit: "µm" },
    ],
  },
  {
    kuerzel: "3.1", bezeichnung: "Abnahmeprüfzeugnis 3.1", herkunft: "DIN EN 10204", artikel: [],
    beschreibung: "Ergebnisse spezifischer Prüfungen, bestätigt durch einen von der Fertigung unabhängigen Abnahmebeauftragten", merkmale: [],
  },
  {
    kuerzel: "LP", bezeichnung: "Lackprüfprotokoll", herkunft: "eigenes", artikel: ["V-410", "V-420", "V-430"],
    beschreibung: "Eigenes Protokoll für lackierte Verkleidungsteile: Schichtdicke und Oberfläche",
    merkmale: [
      { artikel: "V-410", ag: 30, bezeichnung: "Schichtdicke Lack", art: "messwert", soll: 80, unten: 60, oben: 100, einheit: "µm" },
      { artikel: "V-420", ag: 40, bezeichnung: "Schichtdicke Lack", art: "messwert", soll: 80, unten: 60, oben: 100, einheit: "µm" },
      { artikel: "V-430", ag: 50, bezeichnung: "Schichtdicke Lack", art: "messwert", soll: 80, unten: 60, oben: 100, einheit: "µm" },
    ],
  },
  {
    kuerzel: "DP", bezeichnung: "Dichtheitsprotokoll", herkunft: "eigenes", artikel: ["V-420"],
    beschreibung: "Eigenes Protokoll für Späneschutzwannen: Wasserprobe der Schweißnähte",
    merkmale: [
      { artikel: "V-420", ag: 30, bezeichnung: "Dichtheit: Wasserprobe 30 min", art: "sichtpruefung", soll: null, unten: null, oben: null, einheit: "" },
    ],
  },
];

// ----- Beispielaufträge -----
// Die Tabelle auf auftraege.html steht fest im HTML. Hier steht nur, was die Skripte über sie wissen müssen:
// Artikel und geforderte Zertifikate (für die Löschsperren).
// loeschbar = noch kein Arbeitsgang gestartet (angelegt, freigegeben oder storniert).
const BEISPIEL_AUFTRAEGE = [
  { nummer: "FA-0997", artikel: "F-310", zertifikate: [], loeschbar: true },
  { nummer: "FA-0998", artikel: "V-410", zertifikate: ["LP"] },
  { nummer: "FA-0999", artikel: "F-310", zertifikate: ["2.1"] },
  { nummer: "FA-1000", artikel: "V-420", zertifikate: ["DP"] },
  { nummer: "FA-1001", artikel: "V-410", zertifikate: ["LP"] },
  { nummer: "FA-1002", artikel: "F-310", zertifikate: ["2.2"] },
  { nummer: "FA-1003", artikel: "V-430", zertifikate: [] },
  { nummer: "FA-1004", artikel: "F-310", zertifikate: ["3.1"] },
  { nummer: "FA-1005", artikel: "V-420", zertifikate: [], loeschbar: true },
  { nummer: "FA-1006", artikel: "W-200", zertifikate: ["2.2"], loeschbar: true },
];

// ----- Abgeschlossene Aufträge mit Soll- und Ist-Zeiten -----
// Grundlage für nachkalkulation.html und auswertung.html. Dieselben Zahlen wie in der Datenbank
// (Sicht v_nachkalkulation_arbeitsgang). Gespeichert sind nur Minuten und Stundensatz.
// Kosten, Abweichungen und Ampeln rechnet gemeinsam.js (Funktion nachkalkulation).
//   menge = bestellt, gut / ausschuss = Ergebnis der Fertigung
//   je Arbeitsgang: Soll und Ist für Rüsten und Bearbeiten in Minuten, Stundensatz zum Zeitpunkt des Auftrags
//   ergebnis = Text der Karte „Ergebnis“ auf nachkalkulation.html
const ABGESCHLOSSENE_AUFTRAEGE = [
  {
    nummer: "FA-0998", artikel: "V-410", artikelName: "Seitenverkleidung Fräszentrum",
    menge: 60, gut: 60, ausschuss: 0, abschluss: "2026-09-18", status: "nachkalkuliert",
    arbeitsgaenge: [
      { ag: 10, name: "Auslasern", platz: "AP-10", platzName: "Laserschneidanlage", satz: 110, sollRuesten: 15, sollBearbeiten: 150, istRuesten: 15, istBearbeiten: 140 },
      { ag: 20, name: "Kanten", platz: "AP-20", platzName: "Abkantpresse", satz: 75, sollRuesten: 20, sollBearbeiten: 180, istRuesten: 26, istBearbeiten: 195 },
      { ag: 30, name: "Lackieren", platz: "AP-60", platzName: "Lackieranlage", satz: 70, sollRuesten: 25, sollBearbeiten: 240, istRuesten: 24, istBearbeiten: 250 },
      { ag: 40, name: "Verpacken und versenden", platz: "AP-70", platzName: "Versandplatz", satz: 40, sollRuesten: 10, sollBearbeiten: 30, istRuesten: 10, istBearbeiten: 28 },
    ],
    ergebnis: "<p>Der Auftrag lag mit <strong>+1,9 %</strong> im Plan, alle 60 Teile waren gut. Auffällig ist das <strong>Kanten</strong> mit 221 statt 200 min (+10,5 %): Das Rüsten dauerte 26 statt 20 min (+30 %), das Bearbeiten 195 statt 180 min (+8,3 %).</p>"
      + "<p>Das Auslasern (−6,1 %) und der Versand (−5,0 %) waren schneller als geplant und haben die Mehrzeit beim Kanten fast ausgeglichen.</p>"
      + "<p>Zusammen mit FA-1001 (Rüsten 32 min) ergibt sich beim Kanten im Schnitt 29 statt 20 min. Das ist die Grundlage für den Vorschlag im Arbeitsplan: <a href=\"artikel.html#abgleich\">Vorschlag ansehen</a>.</p>",
  },
  {
    nummer: "FA-0999", artikel: "F-310", artikelName: "Flansch DN80",
    menge: 20, gut: 19, ausschuss: 1, abschluss: "2026-09-23", status: "nachkalkuliert",
    arbeitsgaenge: [
      { ag: 10, name: "Ronde auslasern", platz: "AP-10", platzName: "Laserschneidanlage", satz: 110, sollRuesten: 10, sollBearbeiten: 40, istRuesten: 9, istBearbeiten: 38 },
      { ag: 20, name: "Drehen", platz: "AP-40", platzName: "CNC-Drehmaschine", satz: 85, sollRuesten: 25, sollBearbeiten: 60, istRuesten: 27, istBearbeiten: 65 },
      { ag: 30, name: "Lochkreis fräsen", platz: "AP-50", platzName: "CNC-Fräsmaschine", satz: 95, sollRuesten: 40, sollBearbeiten: 100, istRuesten: 40, istBearbeiten: 100 },
      { ag: 40, name: "Verpacken und versenden", platz: "AP-70", platzName: "Versandplatz", satz: 40, sollRuesten: 10, sollBearbeiten: 10, istRuesten: 10, istBearbeiten: 9 },
    ],
    ergebnis: "<p>Der Auftrag lief mit <strong>+0,8 %</strong> im Plan. Nur das <strong>Drehen</strong> lag mit 92 statt 85 min (+8,2 %) darüber: Rüsten 27 statt 25 min, Bearbeiten 65 statt 60 min. Das Fräsen traf die Planzeit genau.</p>"
      + "<p>Ein Ausschussteil verteilt die Kosten auf nur 19 Gutstücke. Deshalb steigen die Kosten pro Stück mit +6,2 % stärker als die Gesamtkosten.</p>"
      + "<p class=\"leise klein\">Keine Anpassung am Arbeitsplan von F-310 nötig. Nachkalkulation abgeschlossen.</p>",
  },
  {
    nummer: "FA-1001", artikel: "V-410", artikelName: "Seitenverkleidung Fräszentrum",
    menge: 50, gut: 48, ausschuss: 2, abschluss: "2026-09-28", status: "fertig",
    arbeitsgaenge: [
      { ag: 10, name: "Auslasern", platz: "AP-10", platzName: "Laserschneidanlage", satz: 110, sollRuesten: 15, sollBearbeiten: 125, istRuesten: 14, istBearbeiten: 126 },
      { ag: 20, name: "Kanten", platz: "AP-20", platzName: "Abkantpresse", satz: 75, sollRuesten: 20, sollBearbeiten: 150, istRuesten: 32, istBearbeiten: 150 },
      { ag: 30, name: "Lackieren", platz: "AP-60", platzName: "Lackieranlage", satz: 70, sollRuesten: 25, sollBearbeiten: 200, istRuesten: 26, istBearbeiten: 225 },
      { ag: 40, name: "Verpacken und versenden", platz: "AP-70", platzName: "Versandplatz", satz: 40, sollRuesten: 10, sollBearbeiten: 25, istRuesten: 9, istBearbeiten: 25 },
    ],
    ergebnis: "<p>Die Mehrkosten entstehen beim <strong>Lackieren</strong> und beim <strong>Kanten</strong>: Das Lackieren hat in der Bearbeitung 25 min länger gedauert als geplant (+12,5 %), beim Kanten hat das Rüsten 12 min länger gedauert (+60 %).</p>"
      + "<p>Durch 2 Ausschussteile verteilen sich die Kosten auf nur 48 Gutstücke. Deshalb steigen die Kosten pro Stück stärker als die Gesamtkosten.</p>"
      + "<p>Die Rüstzeit beim Kanten liegt auch im Schnitt aller V-410-Aufträge über Plan. Der Arbeitsplan schlägt deshalb 29 statt 20 min vor: <a href=\"artikel.html#abgleich\">Vorschlag ansehen</a>.</p>"
      + "<p class=\"leise klein\">AG 20 war einmal 12 min unterbrochen (Werkzeug fehlt). Diese Zeit steckt nicht in der Ist-Zeit, sie erscheint in der <a href=\"auswertung.html\">Auswertung der Unterbrechungen</a>. Eine Buchung an AG 20 hat Lena Hoffmann nachgetragen (Stempeln vergessen).</p>",
  },
];

// ----- Benutzer -----
// Für benutzer.html, dieselben wie in datenbank/02_testdaten.sql.
// Die Anmeldung selbst nutzt die Liste BENUTZER in prototyp.js.
const BEISPIEL_BENUTZER = [
  { vorname: "Sven", nachname: "Petersen", persnr: 1000, email: "sven.petersen@fa-digital.de", rolle: "admin", status: "aktiv" },
  { vorname: "Anna", nachname: "Becker", persnr: 1001, email: "anna.becker@fa-digital.de", rolle: "arbeitsvorbereitung", status: "aktiv" },
  { vorname: "Lena", nachname: "Hoffmann", persnr: 1002, email: "lena.hoffmann@fa-digital.de", rolle: "meister", status: "aktiv" },
  { vorname: "Tobias", nachname: "Krüger", persnr: 1010, email: "tobias.krueger@fa-digital.de", rolle: "controlling", status: "aktiv" },
  { vorname: "Katrin", nachname: "Wagner", persnr: 1044, email: "katrin.wagner@fa-digital.de", rolle: "werker", status: "inaktiv" },
  { vorname: "Fachkraft", nachname: "Lasern", persnr: 2001, email: "lasern@fa-digital.de", rolle: "werker", status: "aktiv" },
  { vorname: "Fachkraft", nachname: "Kanten", persnr: 2002, email: "kanten@fa-digital.de", rolle: "werker", status: "aktiv" },
  { vorname: "Fachkraft", nachname: "Schweißen", persnr: 2003, email: "schweissen@fa-digital.de", rolle: "werker", status: "aktiv" },
  { vorname: "Fachkraft", nachname: "Drehen", persnr: 2004, email: "drehen@fa-digital.de", rolle: "werker", status: "aktiv" },
  { vorname: "Fachkraft", nachname: "Fräsen", persnr: 2005, email: "fraesen@fa-digital.de", rolle: "werker", status: "aktiv" },
  { vorname: "Fachkraft", nachname: "Lackieren", persnr: 2006, email: "lackieren@fa-digital.de", rolle: "werker", status: "aktiv" },
  { vorname: "Fachkraft", nachname: "Versand", persnr: 2007, email: "versand@fa-digital.de", rolle: "werker", status: "aktiv" },
  { vorname: "Fachkraft", nachname: "Prüfen", persnr: 2008, email: "pruefen@fa-digital.de", rolle: "werker", status: "aktiv" },
  { vorname: "Fachkraft", nachname: "Sägen", persnr: 2009, email: "saegen@fa-digital.de", rolle: "werker", status: "aktiv" },
  { vorname: "Fachkraft", nachname: "Montage", persnr: 2010, email: "montage@fa-digital.de", rolle: "werker", status: "aktiv" },
];
