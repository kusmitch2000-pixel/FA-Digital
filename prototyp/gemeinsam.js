// =====================================================================
// gemeinsam.js – Funktionen, die mehrere Seiten der Arbeitsvorbereitung brauchen
// =====================================================================
// Nur für den Prototyp auf GitHub Pages. Dort gibt es keinen Server und keine Datenbank.
// Deshalb merkt sich der Browser alle Änderungen selbst (localStorage). Jeder Besucher hat
// seinen eigenen Stand. In der Laravel-App übernimmt das die Datenbank.
//
// Reihenfolge der Skripte in den HTML-Seiten:
//   prototyp.js  → Anmeldung und Rollen (BENUTZER, darf, angemeldeteEmail)
//   daten.js     → Beispieldaten
//   gemeinsam.js → diese Datei
//   artikel.js, auftraege.js … → das Skript der jeweiligen Seite
//
// Inhalt:
//   1. Speicher im Browser
//   2. Daten lesen (Artikel, Arbeitsplätze, Zertifikate, Aufträge)
//   3. Reihenfolge im Fertigungsfluss
//   4. Rechnen wie in den Sichten der Datenbank
//   5. Anzeige: Zahlen, Texte, Meldungen, Knöpfe

// ---------------------------------------------------------------------
// 1. Speicher im Browser
// ---------------------------------------------------------------------

// Schlüssel, unter denen der Browser speichert. Die Versionsnummer im Namen sorgt dafür,
// dass alte, nicht mehr passende Stände nicht mehr gelesen werden.
const SPEICHER_ARTIKEL = "fa-digital-artikel-v3";
const SPEICHER_ZERTIFIKATE = "fa-digital-zertifikate-v1";
const SPEICHER_AUFTRAEGE = "fa-digital-auftraege-v2";
const SPEICHER_GELOESCHT = "fa-digital-auftraege-geloescht-v1";
const SPEICHER_NUMMER = "fa-digital-auftragsnummer-v1";
const SPEICHER_ARBEITSPLAETZE = "fa-digital-arbeitsplaetze-v1";

// Wert lesen. Gibt es nichts Gespeichertes, kommt der Ersatzwert zurück.
function lesen(schluessel, ersatz) {
  try {
    const wert = JSON.parse(localStorage.getItem(schluessel));
    return wert || ersatz;
  } catch (fehler) {
    return ersatz;
  }
}

// Wert speichern. null löscht den Eintrag, dann gelten wieder die Beispieldaten.
function schreiben(schluessel, wert) {
  try {
    if (wert === null) {
      localStorage.removeItem(schluessel);
    } else {
      localStorage.setItem(schluessel, JSON.stringify(wert));
    }
  } catch (fehler) {
    // Ohne Speicher (z. B. privates Fenster) gilt die Änderung nur bis zum Neuladen
  }
}

// Unabhängige Kopie der Beispieldaten. So verändert die Seite nie die Originale in daten.js.
function kopie(wert) {
  return JSON.parse(JSON.stringify(wert));
}

// ---------------------------------------------------------------------
// 2. Daten lesen: gespeicherter Stand, sonst die Beispieldaten
// ---------------------------------------------------------------------

// Arbeitsplätze einmal beim Laden lesen. arbeitsplaetze.js ändert diese Liste direkt.
const ARBEITSPLAETZE = lesen(SPEICHER_ARBEITSPLAETZE, null) || kopie(ARBEITSPLAETZE_BEISPIEL);

function alleArtikel() {
  return lesen(SPEICHER_ARTIKEL, null) || kopie(ARTIKEL_BEISPIEL);
}

function alleZertifikate() {
  return lesen(SPEICHER_ZERTIFIKATE, null) || kopie(ZERTIFIKATE_BEISPIEL);
}

// Ein Arbeitsplatz nach seiner Nummer, z. B. arbeitsplatz("AP-20")
function arbeitsplatz(nummer) {
  return ARBEITSPLAETZE.find((platz) => platz.nummer === nummer);
}

// Alle Aufträge: die Beispielaufträge ohne die gelöschten, dazu die neu angelegten
function vorhandeneAuftraege() {
  const geloescht = lesen(SPEICHER_GELOESCHT, []);
  const beispiele = BEISPIEL_AUFTRAEGE.filter((auftrag) => !geloescht.includes(auftrag.nummer));

  const neue = lesen(SPEICHER_AUFTRAEGE, []).map((auftrag) => ({
    nummer: auftrag.nummer,
    artikel: auftrag.artikelnummer,
    zertifikate: auftrag.zertifikate || [],
  }));

  return beispiele.concat(neue);
}

// Aufträge, die einen Artikel oder ein Zertifikat nutzen. Was in einem Auftrag vorkommt,
// darf nicht gelöscht werden (in der Datenbank verhindert das der Fremdschlüssel).
function auftraegeMitArtikel(artikelnummer) {
  return vorhandeneAuftraege()
    .filter((auftrag) => auftrag.artikel === artikelnummer)
    .map((auftrag) => auftrag.nummer);
}

function auftraegeMitZertifikat(kuerzel) {
  return vorhandeneAuftraege()
    .filter((auftrag) => auftrag.zertifikate.includes(kuerzel))
    .map((auftrag) => auftrag.nummer);
}

// Zertifikate, die ein Kunde für diesen Artikel fordern kann.
// Ein Zertifikat ohne Artikelliste gilt für alle Artikel.
function zertifikateFuer(artikelnummer) {
  return alleZertifikate().filter((zertifikat) =>
    zertifikat.artikel.length === 0 || zertifikat.artikel.includes(artikelnummer));
}

// Prüfmerkmale, die ein Zertifikat bei einem Artikel zusätzlich verlangt
function zusatzpruefungen(zertifikat, artikelnummer) {
  return zertifikat.merkmale.filter((merkmal) => merkmal.artikel === artikelnummer);
}

// ---------------------------------------------------------------------
// 3. Reihenfolge im Fertigungsfluss
// ---------------------------------------------------------------------

// AG-Nummer aus der Position im Arbeitsplan: 1. Schritt = AG 10, 2. Schritt = AG 20 …
function agNummer(index) {
  return (index + 1) * 10;
}

// Rang eines Arbeitsplatzes im Ablauf. Erst zählt die Station (Auslasern vor Umformen …),
// innerhalb einer Station die Reihenfolge der Arbeitsplatzliste (in der Zerspanung erst Drehen, dann Fräsen).
function rangImAblauf(nummer) {
  const index = ARBEITSPLAETZE.findIndex((platz) => platz.nummer === nummer);
  if (index < 0) {
    return STATIONSFOLGE.length * 1000;   // unbekannter Arbeitsplatz: ganz ans Ende
  }

  let station = STATIONSFOLGE.indexOf(ARBEITSPLAETZE[index].station);
  if (station < 0) {
    station = STATIONSFOLGE.length;
  }
  return station * 1000 + index;
}

// Arbeitsplan nach dem Fertigungsfluss sortieren:
// Auslasern → Umformen → Bearbeitung → Zerspanung → Lackierung → Versand.
// Zwei Schritte am selben Arbeitsplatz behalten ihre bisherige Reihenfolge.
function nachAblaufSortiert(plan) {
  const mitPosition = plan.map((schritt, index) => ({ schritt: schritt, index: index }));

  mitPosition.sort((a, b) => {
    const unterschied = rangImAblauf(a.schritt.arbeitsplatz) - rangImAblauf(b.schritt.arbeitsplatz);
    return unterschied !== 0 ? unterschied : a.index - b.index;
  });

  return mitPosition.map((eintrag) => eintrag.schritt);
}

// ---------------------------------------------------------------------
// 4. Rechnen wie in den Sichten der Datenbank
// ---------------------------------------------------------------------

// Vorkalkulation eines Artikels für eine Menge:
//   Soll-Zeit  = Rüstzeit + Menge × Stückzeit           (Minuten)
//   Soll-Kosten = Soll-Zeit in Stunden × Stundensatz      (Euro)
function vorkalkulation(artikel, menge) {
  const zeilen = artikel.plan.map((schritt, index) => {
    const platz = arbeitsplatz(schritt.arbeitsplatz);
    const sollZeit = schritt.ruestzeit + menge * schritt.stueckzeit;
    const sollKosten = Math.round(sollZeit / 60 * platz.stundensatz * 100) / 100;   // auf Cent gerundet

    return {
      ag: agNummer(index),
      arbeitsgang: schritt.arbeitsgang,
      platz: platz,
      ruestzeit: schritt.ruestzeit,
      stueckzeit: schritt.stueckzeit,
      sollZeit: sollZeit,
      sollKosten: sollKosten,
    };
  });

  // Summen über alle Arbeitsgänge
  let zeit = 0;
  let kosten = 0;
  zeilen.forEach((zeile) => {
    zeit += zeile.sollZeit;
    kosten += zeile.sollKosten;
  });

  return { zeilen: zeilen, zeit: zeit, kosten: kosten };
}

// Soll-Zeit eines ganzen Arbeitsplans für eine Menge (Summe aller Arbeitsgänge)
function sollZeitVon(plan, menge) {
  let summe = 0;
  plan.forEach((schritt) => {
    summe += schritt.ruestzeit + menge * schritt.stueckzeit;
  });
  return summe;
}

// Arbeitsgänge eines neuen Auftrags: eine Kopie des Arbeitsplans („bewusste Kopie“).
// Stundensatz und Zeiten bleiben für diesen Auftrag fest, auch wenn sich der Arbeitsplan später ändert.
function arbeitsplanKopie(artikel) {
  return nachAblaufSortiert(artikel.plan).map((schritt) => {
    const platz = arbeitsplatz(schritt.arbeitsplatz) || { bezeichnung: schritt.arbeitsplatz, station: "", stundensatz: 0 };
    return {
      arbeitsgang: schritt.arbeitsgang,
      arbeitsplatz: schritt.arbeitsplatz,
      platzName: platz.bezeichnung,
      station: platz.station,
      stundensatz: platz.stundensatz,
      ruestzeit: schritt.ruestzeit,
      stueckzeit: schritt.stueckzeit,
      pruefmerkmale: schritt.pruefmerkmale || [],
    };
  });
}

// Checkliste eines Auftrags: je Arbeitsgang eine Liste von Prüfpunkten.
// Dazu gehören die Prüfmerkmale des Arbeitsschritts (immer) und die der geforderten Zertifikate.
// Ergebnis je Prüfpunkt: { merkmal, kuerzel }, kuerzel ist leer bei „immer prüfen“.
function pruefpunkteFuer(artikelnummer, plan, geforderteKuerzel) {
  const zertifikate = alleZertifikate().filter((zertifikat) => geforderteKuerzel.includes(zertifikat.kuerzel));

  return plan.map((schritt, index) => {
    const ag = agNummer(index);
    const punkte = [];

    // Prüfmerkmale des Arbeitsschritts: immer
    (schritt.pruefmerkmale || []).forEach((merkmal) => {
      punkte.push({ merkmal: merkmal, kuerzel: "" });
    });

    // Prüfmerkmale der geforderten Zertifikate für diesen Artikel und Arbeitsgang
    zertifikate.forEach((zertifikat) => {
      zertifikat.merkmale
        .filter((merkmal) => merkmal.artikel === artikelnummer && merkmal.ag === ag)
        .forEach((merkmal) => punkte.push({ merkmal: merkmal, kuerzel: zertifikat.kuerzel }));
    });

    return punkte;
  });
}

// Auf Stellen runden, z. B. runden(256.6666, 2) → 256.67
function runden(wert, stellen) {
  const faktor = Math.pow(10, stellen);
  return Math.round(wert * faktor) / faktor;
}

// Abweichung in Prozent: (Ist − Soll) ÷ Soll × 100, auf eine Stelle gerundet
function abweichungProzent(soll, ist) {
  if (soll === 0) {
    return 0;
  }
  return runden((ist - soll) / soll * 100, 1);
}

// Ampel wie in den Sichten: bis 5 % über Soll grün, bis 10 % gelb, darüber rot
function ampel(soll, ist) {
  if (ist <= soll * 1.05) {
    return "gruen";
  }
  if (ist <= soll * 1.10) {
    return "gelb";
  }
  return "rot";
}

// Text zur Ampel
const BEWERTUNG = { gruen: "im Plan", gelb: "leicht über Plan", rot: "deutlich über Plan" };

// Nachkalkulation eines abgeschlossenen Auftrags (Daten aus ABGESCHLOSSENE_AUFTRAEGE in daten.js).
// Rechnet wie die Sichten v_nachkalkulation_arbeitsgang und v_nachkalkulation_auftrag:
//   Zeit   = Rüsten + Bearbeiten (Minuten)
//   Kosten = Zeit in Stunden × Stundensatz, je Arbeitsgang auf Cent gerundet
//   Summe  = aus den ungerundeten Kosten, erst am Ende gerundet
//   Kosten je Stück: Soll = Soll-Kosten ÷ bestellte Menge, Ist = Ist-Kosten ÷ Gutstücke
function nachkalkulation(auftrag) {
  let sollZeit = 0;
  let istZeit = 0;
  let sollKostenGenau = 0;
  let istKostenGenau = 0;

  // 1. Je Arbeitsgang
  const zeilen = auftrag.arbeitsgaenge.map((ag) => {
    const soll = ag.sollRuesten + ag.sollBearbeiten;
    const ist = ag.istRuesten + ag.istBearbeiten;

    // Für die Summen mitzählen
    sollZeit += soll;
    istZeit += ist;
    sollKostenGenau += soll / 60 * ag.satz;
    istKostenGenau += ist / 60 * ag.satz;

    return {
      ag: ag,
      sollZeit: soll,
      istZeit: ist,
      sollKosten: runden(soll / 60 * ag.satz, 2),
      istKosten: runden(ist / 60 * ag.satz, 2),
      abweichung: abweichungProzent(soll, ist),
      ampel: ampel(soll, ist),
    };
  });

  // 2. Summen des Auftrags. Die Ampel richtet sich hier nach den Kosten.
  const sollKosten = runden(sollKostenGenau, 2);
  const istKosten = runden(istKostenGenau, 2);

  // 3. Kosten je Stück
  const sollJeStueck = runden(sollKosten / auftrag.menge, 2);
  const istJeGutstueck = runden(istKosten / auftrag.gut, 2);

  return {
    zeilen: zeilen,
    sollZeit: sollZeit,
    istZeit: istZeit,
    zeitAbweichung: abweichungProzent(sollZeit, istZeit),
    sollKosten: sollKosten,
    istKosten: istKosten,
    kostenAbweichung: abweichungProzent(sollKosten, istKosten),
    ampel: ampel(sollKosten, istKosten),
    sollJeStueck: sollJeStueck,
    istJeGutstueck: istJeGutstueck,
    stueckAbweichung: abweichungProzent(sollJeStueck, istJeGutstueck),
    stueckAmpel: ampel(sollJeStueck, istJeGutstueck),
  };
}

// ---------------------------------------------------------------------
// 5. Anzeige: Zahlen, Texte, Meldungen, Knöpfe
// ---------------------------------------------------------------------

// Betrag in Euro, z. B. euro(755) → "755,00 €"
function euro(wert) {
  return zahl(wert, 2) + " €";
}

// Zahl mit Vorzeichen für Abweichungen, z. B. mitVorzeichen(5.9, 1, " %") → "+5,9 %",
// mitVorzeichen(-0.66, 2, " €") → "−0,66 €", bei 0 → "±0,0 %"
function mitVorzeichen(wert, stellen, einheit) {
  const gerundet = runden(wert, stellen);
  let zeichen = "±";
  if (gerundet > 0) {
    zeichen = "+";
  } else if (gerundet < 0) {
    zeichen = "−";
  }
  return zeichen + zahl(Math.abs(gerundet), stellen) + einheit;
}

// CSS-Klasse für Abweichungen: über Plan rot, sonst grün
function abweichungsKlasse(wert) {
  return wert > 0 ? "ueber" : "unter";
}

// Datei im Browser speichern, z. B. eine CSV-Datei. Es gibt keinen Server, deshalb entsteht die Datei direkt hier.
// zeilen: Liste von Zeilen, jede Zeile eine Liste von Werten. Trennzeichen Semikolon, damit Excel die Spalten erkennt.
function csvHerunterladen(dateiname, zeilen) {
  // Jeden Wert in Anführungszeichen, Anführungszeichen im Wert verdoppeln
  const csv = zeilen.map((zeile) => zeile.map((wert) => '"' + String(wert).replace(/"/g, '""') + '"').join(";")).join("\r\n");

  // ﻿ am Anfang sagt Excel, dass die Datei UTF-8 ist (sonst werden Umlaute falsch angezeigt)
  const datei = new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(datei);
  link.download = dateiname;
  link.click();
  URL.revokeObjectURL(link.href);
}

// Zahl im deutschen Format, z. B. zahl(1234.5, 2) → "1.234,50"
function zahl(wert, stellen) {
  return Number(wert).toLocaleString("de-DE", { minimumFractionDigits: stellen, maximumFractionDigits: stellen });
}

// Minuten, ganze Zahlen ohne Nachkommastelle: minuten(20) → "20 min", minuten(2.5) → "2,5 min"
function minuten(wert) {
  return zahl(wert, Number.isInteger(wert) ? 0 : 1) + " min";
}

// Datum aus „2026-11-29“ oder einem Zeitpunkt deutsch anzeigen, z. B. „29.11.2026, 14:30“
function datumText(iso) {
  if (!iso) {
    return "–";
  }
  const datum = new Date(iso);
  if (isNaN(datum)) {
    return iso.split("-").reverse().join(".");
  }
  let ergebnis = datum.toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit", year: "numeric" });
  if (iso.length > 10) {   // mit Uhrzeit
    ergebnis += ", " + datum.toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" });
  }
  return ergebnis;
}

// Heutiges Datum als „2026-11-29“ (Format von <input type="date">)
function heute() {
  return new Date().toISOString().slice(0, 10);
}

// Text sicher ins HTML einsetzen: Zeichen wie < und " werden unschädlich gemacht.
// Ohne diesen Schutz könnte z. B. eine Artikelbezeichnung fremden HTML-Code einschleusen.
function text(wert) {
  const element = document.createElement("span");
  element.textContent = wert;
  return element.innerHTML.replace(/"/g, "&quot;");
}

// Meldung über einer Liste oder einem Formular anzeigen.
// art: "" = Erfolg (grün), "fehler" (rot) oder "warnung" (gelb)
function meldungZeigen(element, satz, art) {
  element.hidden = false;
  element.className = art ? "hinweis " + art : "hinweis";
  element.textContent = satz;
}

// Name des angemeldeten Test-Benutzers (aus prototyp.js)
function angemeldeterName() {
  try {
    return BENUTZER[angemeldeteEmail()].name;
  } catch (fehler) {
    return "Arbeitsvorbereitung";
  }
}

// Knöpfe, die erst nach dem Laden entstehen, nach Rolle ausblenden.
// Ein Knopf mit data-recht-js="auftrag.anlegen" verschwindet für Rollen ohne dieses Recht.
// (Für feste Knöpfe im HTML macht das prototyp.js mit data-recht.)
function rechteAnwenden(bereich) {
  if (typeof darf !== "function" || typeof angemeldeteEmail !== "function") {
    return;
  }
  const rolle = BENUTZER[angemeldeteEmail()].rolle;
  bereich.querySelectorAll("[data-recht-js]").forEach((element) => {
    if (!darf(rolle, element.dataset.rechtJs)) {
      element.remove();
    }
  });
}

// Auswahlliste der Arbeitsplätze, nach Station gruppiert (<optgroup>).
// Inaktive Arbeitsplätze nur, wenn sie schon gewählt sind.
function arbeitsplatzAuswahl(gewaehlt) {
  const sortiert = ARBEITSPLAETZE.slice().sort((a, b) => rangImAblauf(a.nummer) - rangImAblauf(b.nummer));

  // Arbeitsplätze je Station sammeln
  const gruppen = {};
  sortiert.forEach((platz) => {
    if (platz.aktiv !== false || platz.nummer === gewaehlt) {
      if (!gruppen[platz.station]) {
        gruppen[platz.station] = [];
      }
      gruppen[platz.station].push(platz);
    }
  });

  // Je Station eine Gruppe mit ihren Arbeitsplätzen
  let html = "";
  Object.keys(gruppen).forEach((station) => {
    html += `<optgroup label="${text(station)}">`;
    gruppen[station].forEach((platz) => {
      const ausgewaehlt = platz.nummer === gewaehlt ? " selected" : "";
      html += `<option value="${text(platz.nummer)}"${ausgewaehlt}>${text(platz.bezeichnung)} (${text(platz.nummer)})</option>`;
    });
    html += "</optgroup>";
  });
  return html;
}

// Knopf „Löschen“. Wird das Element in Aufträgen verwendet, ist er gesperrt und nennt die Aufträge.
//   attribut: z. B. "data-artikel-loeschen", wert: was gelöscht wird (Index oder Nummer)
//   recht: optional, Recht aus prototyp.js, ohne das der Knopf verschwindet
function loeschKnopf(attribut, wert, verwendetIn, recht) {
  let zusatz = "";
  if (recht) {
    zusatz += ` data-recht-js="${recht}"`;
  }
  if (verwendetIn.length > 0) {
    zusatz += ` disabled title="Wird verwendet in ${text(verwendetIn.join(", "))}"`;
  }
  return `<button type="button" class="btn btn-klein btn-gefahr" ${attribut}="${text(wert)}"${zusatz}>Löschen</button>`;
}

// Löschen in zwei Schritten: Der erste Klick fragt „Wirklich löschen?“, erst der zweite löscht.
// Nach 4 Sekunden ohne zweiten Klick steht wieder „Löschen“ auf dem Knopf.
function loeschenBestaetigt(knopf) {
  if (knopf.dataset.sicher === "1") {
    return true;
  }
  const beschriftung = knopf.textContent;
  knopf.dataset.sicher = "1";
  knopf.textContent = "Wirklich löschen?";
  setTimeout(() => {
    if (knopf.isConnected) {
      delete knopf.dataset.sicher;
      knopf.textContent = beschriftung;
    }
  }, 4000);
  return false;
}
