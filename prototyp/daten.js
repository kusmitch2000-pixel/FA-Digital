// =====================================================================
// daten.js – Beispieldaten des Prototyps
// =====================================================================
// Dieselben Daten wie in datenbank/02_testdaten.sql (Laravel-App).
// Hier stehen nur Daten, keine Funktionen. Was der Besucher ändert, speichert
// gemeinsam.js im Browser (localStorage). Die Beispieldaten hier bleiben unverändert.
//
// Eingebunden von: artikel.html, zertifikate.html, auftrag-anlegen.html,
// auftraege.html, arbeitsplaetze.html und auftrag-detail.html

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
