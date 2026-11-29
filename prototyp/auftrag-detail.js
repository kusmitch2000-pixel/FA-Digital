// =====================================================================
// auftrag-detail.js – Detailseite für neu angelegte Aufträge (auftrag-detail.html?nr=FA-1007)
// =====================================================================
// Ohne ?nr= zeigt auftrag-detail.html den festen Beispielauftrag FA-1002 aus dem HTML.
// Mit ?nr= ersetzt dieses Skript den Inhalt durch den selbst angelegten Auftrag:
// freigeben, vor dem Start bearbeiten, Werker zuordnen, Checkliste ansehen, löschen.

function auftragDetailSeite(nummer) {
  const inhalt = document.querySelector("main.inhalt");

  // Werker zum Zuordnen: dieselben Namen wie die Test-Benutzer der Rolle Werker in prototyp.js
  const WERKER = ["Fachkraft Lasern", "Fachkraft Kanten", "Fachkraft Schweißen", "Fachkraft Drehen", "Fachkraft Fräsen",
    "Fachkraft Lackieren", "Fachkraft Versand", "Fachkraft Prüfen", "Fachkraft Sägen", "Fachkraft Montage"];

  // Zustand der Seite
  let bearbeiten = false;   // true = Formular „Auftrag bearbeiten“ ist offen
  let meldung = "";         // Rückmeldung nach einer Aktion

  // -------------------------------------------------------------------
  // Auftrag lesen und speichern
  // -------------------------------------------------------------------

  function auftragLesen() {
    return lesen(SPEICHER_AUFTRAEGE, []).find((auftrag) => auftrag.nummer === nummer);
  }

  // Den geänderten Auftrag in der gespeicherten Liste ersetzen
  function speichern(geaendert) {
    const auftraege = lesen(SPEICHER_AUFTRAEGE, []).map((auftrag) => (auftrag.nummer === geaendert.nummer ? geaendert : auftrag));
    schreiben(SPEICHER_AUFTRAEGE, auftraege);
  }

  // Arbeitsgänge des Auftrags. Ältere gespeicherte Aufträge haben noch keine Kopie, dann den Arbeitsplan des Artikels nehmen.
  function planVon(auftrag) {
    if (auftrag.plan) {
      return auftrag.plan;
    }
    const artikel = alleArtikel().find((a) => a.nummer === auftrag.artikelnummer);
    return artikel ? arbeitsplanKopie(artikel) : [];
  }

  // -------------------------------------------------------------------
  // Seite aufbauen: Abschnitt für Abschnitt
  // -------------------------------------------------------------------

  const zurueckLink = '<p class="klein"><a href="auftraege.html">← Zurück zu den Aufträgen</a></p>';

  // Kopf: Nummer, Status und Knöpfe
  function kopf(auftrag) {
    const aenderbar = ["angelegt", "freigegeben"].includes(auftrag.status);
    let knoepfe = "";
    if (auftrag.status === "angelegt") {
      knoepfe += '<button type="button" class="btn btn-primaer" data-aktion="freigeben" data-recht-js="auftrag.freigeben">Freigeben</button>';
    }
    if (aenderbar && !bearbeiten) {
      knoepfe += '<button type="button" class="btn btn-sekundaer" data-aktion="bearbeiten" data-recht-js="auftrag.anlegen">Bearbeiten</button>';
    }
    knoepfe += '<button type="button" class="btn btn-gefahr" data-aktion="loeschen" data-recht-js="auftrag.anlegen">Löschen</button>';

    return `
      <div class="seitenkopf">
        <div>
          <h1>Auftrag ${text(auftrag.nummer)} <span class="badge ${auftrag.status}">${auftrag.status}</span></h1>
          <p class="leise">${text(auftrag.artikel)} · ${auftrag.menge} Stück · Liefertermin ${datumText(auftrag.liefertermin)}</p>
        </div>
        <div class="knopfleiste">${knoepfe}</div>
      </div>`;
  }

  // Hinweise: Rückmeldung und Warnung „Arbeitsgänge ohne Werker“
  function hinweise(auftrag, plan) {
    let html = meldung ? `<div class="hinweis" role="status">${text(meldung)}</div>` : "";

    // Wie viele Arbeitsgänge haben noch keinen Werker?
    const zuordnungen = auftrag.zuordnungen || {};
    let ohneWerker = 0;
    plan.forEach((schritt, i) => {
      if ((zuordnungen[agNummer(i)] || []).length === 0) {
        ohneWerker++;
      }
    });

    if (auftrag.status === "freigegeben" && ohneWerker > 0) {
      const satz = ohneWerker === 1
        ? "1 Arbeitsgang hat noch keinen Werker. Ohne Zuordnung sehen die Werker ihn nicht im Terminal."
        : `${ohneWerker} Arbeitsgänge haben noch keinen Werker. Ohne Zuordnung sehen die Werker sie nicht im Terminal.`;
      html += `<div class="hinweis warnung"><p>${satz}</p></div>`;
    }
    return html;
  }

  // Formular „Auftrag bearbeiten“
  function bearbeitenFormular(auftrag) {
    const geforderte = auftrag.zertifikate || [];
    const zertifikate = zertifikateFuer(auftrag.artikelnummer).map((zertifikat) => {
      const angekreuzt = geforderte.includes(zertifikat.kuerzel) ? " checked" : "";
      return `<label class="auswahl"><input type="checkbox" name="a-zertifikat" value="${text(zertifikat.kuerzel)}"${angekreuzt}>
        <strong>${text(zertifikat.kuerzel)}</strong> ${text(zertifikat.bezeichnung)}</label>`;
    }).join("");

    return `
      <form class="karte" id="auftrag-aendern">
        <h2>Auftrag bearbeiten</h2>
        <p class="leise klein">Geht nur, solange noch niemand an dem Auftrag gearbeitet hat. Soll-Zeiten und Checkliste passen sich an.</p>
        <p class="hinweis fehler" id="aendern-fehler" hidden></p>
        <div class="formular-raster">
          <div class="feld"><label for="a-menge">Menge (Stück)</label><input type="number" id="a-menge" min="1" step="1" value="${auftrag.menge}" required></div>
          <div class="feld"><label for="a-termin">Liefertermin</label><input type="date" id="a-termin" min="${heute()}" value="${text(auftrag.liefertermin)}" required></div>
          <div class="feld"><label for="a-kunde">Kunde oder Kommission</label><input type="text" id="a-kunde" value="${text(auftrag.kunde || "")}"></div>
          <div class="feld"><label for="a-bemerkung">Bemerkung</label><input type="text" id="a-bemerkung" value="${text(auftrag.bemerkung || "")}"></div>
        </div>
        <fieldset>
          <legend>Zertifikate, die der Kunde fordert</legend>
          <div class="auswahl-gruppe">${zertifikate}</div>
        </fieldset>
        <div class="knopfleiste" style="margin: 0;">
          <button type="submit" class="btn btn-primaer">Änderungen speichern</button>
          <button type="button" class="btn btn-sekundaer" data-aktion="abbrechen">Abbrechen</button>
        </div>
      </form>`;
  }

  // Kopfdaten und geforderte Zertifikate nebeneinander
  function kopfdatenUndZertifikate(auftrag) {
    const geforderte = auftrag.zertifikate || [];
    let zertifikate = '<p class="leise">Der Kunde fordert kein Zertifikat.</p>';
    if (geforderte.length > 0) {
      zertifikate = geforderte.map((kuerzel) => {
        const zertifikat = alleZertifikate().find((z) => z.kuerzel === kuerzel);
        return `<p><strong>${text(kuerzel)}</strong> ${text(zertifikat ? zertifikat.bezeichnung : "")} <span class="badge offen">gefordert</span></p>`;
      }).join("");
    }

    return `
      <div class="spalten-gleich">
        <section class="karte">
          <h2>Kopfdaten</h2>
          <dl class="kopfdaten">
            <div><dt>Kunde</dt><dd>${text(auftrag.kunde || "–")}</dd></div>
            <div><dt>Angelegt</dt><dd>${datumText(auftrag.angelegtAm)}${auftrag.angelegtVon ? ", " + text(auftrag.angelegtVon) : ""}</dd></div>
            <div><dt>Freigegeben</dt><dd>${datumText(auftrag.freigegebenAm)}</dd></div>
            <div><dt>Bemerkung</dt><dd>${text(auftrag.bemerkung || "–")}</dd></div>
          </dl>
        </section>
        <section class="karte">
          <h2>Geforderte Zertifikate</h2>
          ${zertifikate}
        </section>
      </div>`;
  }

  // Arbeitsgänge mit Soll-Zeit, Soll-Kosten und zugeordneten Werkern, darunter das Zuordnen-Formular
  function arbeitsgaenge(auftrag, plan) {
    const zuordnungen = auftrag.zuordnungen || {};

    let zeilen = "";
    plan.forEach((schritt, i) => {
      const ag = agNummer(i);
      const soll = schritt.ruestzeit + auftrag.menge * schritt.stueckzeit;          // Soll-Zeit in Minuten
      const kosten = soll / 60 * schritt.stundensatz;                               // Soll-Kosten in Euro
      const bereit = auftrag.status === "freigegeben" && i === 0;                   // freigegeben: der erste Arbeitsgang kann starten

      // Zugeordnete Werker mit Knopf „Entfernen“
      const werker = zuordnungen[ag] || [];
      let werkerSpalte = '<span class="leise">noch niemand</span>';
      if (werker.length > 0) {
        werkerSpalte = werker.map((name) =>
          `${text(name)} <button type="button" class="btn btn-klein btn-sekundaer" data-recht-js="auftrag.zuordnen" data-entziehen="${ag}|${text(name)}">Entfernen</button>`).join("<br>");
      }

      zeilen += `
        <tr>
          <td>${ag}</td>
          <td>${text(schritt.arbeitsgang)}</td>
          <td>${text(schritt.station || "")}</td>
          <td>${text(schritt.platzName)} (${text(schritt.arbeitsplatz)})</td>
          <td class="zahl">${minuten(soll)}</td>
          <td class="zahl">${zahl(kosten, 2)} €</td>
          <td><span class="badge ${bereit ? "erledigt" : "offen"}">${bereit ? "bereit" : "offen"}</span></td>
          <td>${werkerSpalte}</td>
        </tr>`;
    });

    // Auswahllisten zum Zuordnen
    const agOptionen = plan.map((schritt, i) => `<option value="${agNummer(i)}">AG ${agNummer(i)} ${text(schritt.arbeitsgang)}</option>`).join("");
    const werkerOptionen = WERKER.map((name) => `<option>${name}</option>`).join("");

    return `
      <section class="karte">
        <h2>Arbeitsgänge</h2>
        <div class="tabelle-scroll">
          <table>
            <thead><tr>
              <th>AG</th><th>Arbeitsgang</th><th>Station</th><th>Arbeitsplatz</th>
              <th class="zahl">Soll-Zeit</th><th class="zahl">Soll-Kosten</th><th>Status</th><th>Werker</th>
            </tr></thead>
            <tbody>${zeilen}</tbody>
            <tfoot><tr><td colspan="4">Summe</td><td class="zahl">${minuten(sollZeitVon(plan, auftrag.menge))}</td><td colspan="3"></td></tr></tfoot>
          </table>
        </div>
        <div class="knopfleiste" data-recht-js="auftrag.zuordnen" style="margin-top: 1rem;">
          <label for="zuordnung-ag" class="leise" style="margin: 0; align-self: center;">Werker zuordnen</label>
          <select id="zuordnung-ag" style="width: auto;">${agOptionen}</select>
          <select id="zuordnung-werker" style="width: auto;">${werkerOptionen}</select>
          <button type="button" class="btn btn-primaer" data-aktion="zuordnen">Zuordnen</button>
        </div>
      </section>`;
  }

  // Checkliste: alle Prüfpunkte je Arbeitsgang
  function checkliste(auftrag, plan) {
    const punkteJeAg = pruefpunkteFuer(auftrag.artikelnummer, plan, auftrag.zertifikate || []);

    let zeilen = "";
    punkteJeAg.forEach((punkte, i) => {
      punkte.forEach((punkt) => {
        const m = punkt.merkmal;
        let soll = "Sichtprüfung";
        if (m.art === "messwert") {
          soll = `${zahl(m.soll === null ? 0 : m.soll, 3)} ${text(m.einheit || "")} (${zahl(m.unten, 3)} bis ${zahl(m.oben, 3)})`;
        }
        const grund = punkt.kuerzel ? `<span class="badge freigegeben">${text(punkt.kuerzel)}</span>` : "immer";
        zeilen += `<tr><td>${agNummer(i)}</td><td>${text(m.bezeichnung)}</td><td>${soll}</td><td>${grund}</td></tr>`;
      });
    });

    if (zeilen === "") {
      zeilen = '<tr><td colspan="4" class="leise">Keine Prüfpunkte.</td></tr>';
    }

    return `
      <section class="karte">
        <h2>Checkliste für den Werker</h2>
        <div class="tabelle-scroll">
          <table>
            <thead><tr><th>AG</th><th>Prüfpunkt</th><th>Soll / Toleranz</th><th>Grund</th></tr></thead>
            <tbody>${zeilen}</tbody>
          </table>
        </div>
      </section>`;
  }

  // Ganze Seite neu aufbauen (nach jeder Aktion)
  function zeigen() {
    const auftrag = auftragLesen();
    if (!auftrag) {
      inhalt.innerHTML = zurueckLink + `<div class="hinweis fehler"><p>Den Auftrag ${text(nummer)} gibt es in diesem Browser nicht (mehr).</p></div>`;
      return;
    }
    const plan = planVon(auftrag);

    inhalt.innerHTML = zurueckLink
      + kopf(auftrag)
      + hinweise(auftrag, plan)
      + (bearbeiten ? bearbeitenFormular(auftrag) : "")
      + kopfdatenUndZertifikate(auftrag)
      + arbeitsgaenge(auftrag, plan)
      + checkliste(auftrag, plan);

    rechteAnwenden(inhalt);   // Knöpfe für Rollen ohne Recht entfernen
  }

  // -------------------------------------------------------------------
  // Klicks auf Knöpfe (data-aktion sagt, welcher Knopf es war)
  // -------------------------------------------------------------------

  inhalt.addEventListener("click", (ereignis) => {
    const knopf = ereignis.target.closest("button");
    if (!knopf) {
      return;
    }
    const auftrag = auftragLesen();
    const aktion = knopf.dataset.aktion;
    meldung = "";

    if (aktion === "freigeben") {
      auftrag.status = "freigegeben";
      auftrag.freigegebenAm = new Date().toISOString();
      speichern(auftrag);
      meldung = `Auftrag ${nummer} ist freigegeben. Jetzt den Arbeitsgängen Werker zuordnen.`;

    } else if (aktion === "bearbeiten") {
      bearbeiten = true;

    } else if (aktion === "abbrechen") {
      bearbeiten = false;

    } else if (aktion === "loeschen") {
      if (!loeschenBestaetigt(knopf)) {
        return;   // erster Klick: nur nachfragen
      }
      schreiben(SPEICHER_AUFTRAEGE, lesen(SPEICHER_AUFTRAEGE, []).filter((a) => a.nummer !== nummer));
      window.location.href = "auftraege.html";
      return;

    } else if (aktion === "zuordnen") {
      // Werker zum Arbeitsgang hinzufügen (doppelte vermeiden)
      const ag = document.getElementById("zuordnung-ag").value;
      const werker = document.getElementById("zuordnung-werker").value;
      auftrag.zuordnungen = auftrag.zuordnungen || {};
      const bisher = (auftrag.zuordnungen[ag] || []).filter((name) => name !== werker);
      auftrag.zuordnungen[ag] = bisher.concat(werker);
      speichern(auftrag);
      meldung = `${werker} ist AG ${ag} zugeordnet.`;

    } else if (knopf.dataset.entziehen) {
      // Werker entfernen. data-entziehen enthält „AG|Name“, z. B. „20|Fachkraft Kanten“
      const [ag, werker] = knopf.dataset.entziehen.split("|");
      auftrag.zuordnungen[ag] = (auftrag.zuordnungen[ag] || []).filter((name) => name !== werker);
      speichern(auftrag);

    } else {
      return;   // anderer Knopf, nichts zu tun
    }

    zeigen();
  });

  // -------------------------------------------------------------------
  // Formular „Auftrag bearbeiten“ absenden
  // -------------------------------------------------------------------

  inhalt.addEventListener("submit", (ereignis) => {
    if (ereignis.target.id !== "auftrag-aendern") {
      return;
    }
    ereignis.preventDefault();

    const auftrag = auftragLesen();
    const menge = Math.floor(Number(document.getElementById("a-menge").value));
    const termin = document.getElementById("a-termin").value;
    const fehler = document.getElementById("aendern-fehler");

    // Prüfen wie in der App: Menge mindestens 1, Liefertermin nicht in der Vergangenheit
    if (!(menge >= 1)) {
      meldungZeigen(fehler, "Die Menge muss mindestens 1 sein.", "fehler");
      return;
    }
    if (!termin || termin < heute()) {
      meldungZeigen(fehler, "Der Liefertermin darf nicht in der Vergangenheit liegen.", "fehler");
      return;
    }

    auftrag.menge = menge;
    auftrag.liefertermin = termin;
    auftrag.kunde = document.getElementById("a-kunde").value.trim();
    auftrag.bemerkung = document.getElementById("a-bemerkung").value.trim();
    auftrag.zertifikate = Array.from(document.querySelectorAll('[name="a-zertifikat"]:checked')).map((feld) => feld.value);
    auftrag.plan = planVon(auftrag);
    auftrag.sollZeit = sollZeitVon(auftrag.plan, menge);   // Soll-Zeit mit der neuen Menge
    speichern(auftrag);

    bearbeiten = false;
    meldung = `Auftrag ${nummer} geändert. Soll-Zeiten und Checkliste sind angepasst.`;
    zeigen();
  });

  zeigen();
}

// Nur mit ?nr= in der Adresse und wenn die Rolle die Seite sehen darf. Sonst bleibt der feste Beispielauftrag FA-1002 stehen
const auftragsNummer = new URLSearchParams(window.location.search).get("nr");
if (auftragsNummer && seiteFreigegeben()) {
  auftragDetailSeite(auftragsNummer);
}
