// =====================================================================
// auftrag-anlegen.js – Seite „Auftrag anlegen“ (auftrag-anlegen.html)
// =====================================================================
// Die Arbeitsvorbereitung wählt Artikel, Menge, Liefertermin und die Zertifikate, die der Kunde fordert.
// Die Vorschau darunter rechnet bei jeder Eingabe neu: Arbeitsgänge, Soll-Zeit, Soll-Kosten, Prüfpunkte.
// Beim Speichern entsteht ein neuer Auftrag mit einer Kopie des Arbeitsplans.

function auftragAnlegenSeite() {
  const formular = document.getElementById("auftrag-formular");
  const artikelAuswahl = formular.artikel;
  const zertifikatFeld = document.getElementById("zertifikat-auswahl");

  // Nur aktive Artikel mit Arbeitsplan lassen sich bestellen
  const artikel = alleArtikel().filter((eintrag) => eintrag.aktiv && eintrag.plan.length > 0);

  // -------------------------------------------------------------------
  // Startwerte
  // -------------------------------------------------------------------

  // Artikelauswahl, gruppiert nach Verkleidungsteilen und Zerspanteilen
  let optionen = "";
  ["Verkleidungsteil", "Zerspanteil"].forEach((art) => {
    const passend = artikel.filter((eintrag) => eintrag.art === art);
    if (passend.length === 0) {
      return;
    }
    optionen += `<optgroup label="${art}e">`;
    passend.forEach((eintrag) => {
      optionen += `<option value="${text(eintrag.nummer)}">${text(eintrag.nummer + " " + eintrag.bezeichnung)}</option>`;
    });
    optionen += "</optgroup>";
  });
  artikelAuswahl.innerHTML = optionen;

  // Liefertermin: Vorschlag in zwei Wochen, frühestens heute
  const termin = new Date();
  termin.setDate(termin.getDate() + 14);
  formular.liefertermin.value = termin.toISOString().slice(0, 10);
  formular.liefertermin.min = heute();

  // -------------------------------------------------------------------
  // Hilfsfunktionen
  // -------------------------------------------------------------------

  function gewaehlterArtikel() {
    return artikel.find((eintrag) => eintrag.nummer === artikelAuswahl.value);
  }

  // Menge als ganze Zahl ab 0
  function menge() {
    return Math.max(0, Math.floor(Number(formular.menge.value) || 0));
  }

  // Kürzel der angekreuzten Zertifikate, z. B. ["2.2", "LP"]
  function gewaehlteZertifikate() {
    return Array.from(zertifikatFeld.querySelectorAll("input:checked")).map((feld) => feld.value);
  }

  // -------------------------------------------------------------------
  // Zertifikate: nur die, die für den gewählten Artikel gelten
  // -------------------------------------------------------------------

  function zertifikateZeigen() {
    const schonGewaehlt = gewaehlteZertifikate();   // angekreuzte bleiben angekreuzt, wenn sie auch passen

    zertifikatFeld.innerHTML = zertifikateFuer(artikelAuswahl.value).map((zertifikat) => {
      const zusatz = zusatzpruefungen(zertifikat, artikelAuswahl.value).length;
      const herkunft = zertifikat.herkunft === "eigenes" ? "eigenes" : "Norm";

      let pruefpunkte = ", ohne zusätzliche Prüfpunkte";
      if (zusatz === 1) {
        pruefpunkte = ", 1 zusätzlicher Prüfpunkt";
      } else if (zusatz > 1) {
        pruefpunkte = `, ${zusatz} zusätzliche Prüfpunkte`;
      }

      const angekreuzt = schonGewaehlt.includes(zertifikat.kuerzel) ? " checked" : "";
      return `
        <label class="auswahl">
          <input type="checkbox" name="zertifikate" value="${text(zertifikat.kuerzel)}"${angekreuzt}>
          <strong>${text(zertifikat.kuerzel)}</strong> ${text(zertifikat.bezeichnung)}
          <span class="leise klein">(${herkunft}${pruefpunkte})</span>
        </label>`;
    }).join("");
  }

  // -------------------------------------------------------------------
  // Vorschau: Arbeitsgänge, Soll-Zeit, Soll-Kosten und Prüfpunkte
  // -------------------------------------------------------------------

  function vorschau() {
    const gewaehlt = gewaehlterArtikel();
    if (!gewaehlt) {
      return;
    }
    const anzahl = menge();
    const rechnung = vorkalkulation(gewaehlt, anzahl);
    const punkte = pruefpunkteFuer(gewaehlt.nummer, nachAblaufSortiert(gewaehlt.plan), gewaehlteZertifikate());

    document.getElementById("vorschau-titel").textContent =
      `Für ${gewaehlt.nummer} ${gewaehlt.bezeichnung}, ${anzahl} Stück · Rohteil: ${gewaehlt.rohteil}`;

    // Eine Zeile je Arbeitsgang
    let html = "";
    rechnung.zeilen.forEach((zeile, index) => {
      // Prüfpunkte dieses Arbeitsgangs, Zertifikats-Prüfpunkte mit Kürzel
      const liste = (punkte[index] || []).map((punkt) => {
        const kuerzel = punkt.kuerzel ? `<span class="badge freigegeben">${text(punkt.kuerzel)}</span> ` : "";
        return kuerzel + text(punkt.merkmal.bezeichnung);
      });

      html += `
        <tr>
          <td>${zeile.ag}</td>
          <td>${text(zeile.arbeitsgang)}</td>
          <td>${text(zeile.platz.station)}</td>
          <td>${text(zeile.platz.bezeichnung)} (${zeile.platz.nummer})</td>
          <td class="zahl">${minuten(zeile.ruestzeit)}</td>
          <td class="zahl">${minuten(zeile.stueckzeit)}</td>
          <td class="zahl">${zahl(zeile.ruestzeit, 0)} + ${anzahl} × ${zahl(zeile.stueckzeit, 1)} = <strong>${minuten(zeile.sollZeit)}</strong></td>
          <td class="zahl">${zahl(zeile.platz.stundensatz, 2)} €/h</td>
          <td class="zahl">${zahl(zeile.sollKosten, 2)} €</td>
          <td class="klein">${liste.length > 0 ? liste.join("<br>") : '<span class="leise">keine</span>'}</td>
        </tr>`;
    });
    document.getElementById("vorschau-zeilen").innerHTML = html;

    // Summen: Zeit auch in Stunden, z. B. „755 min (12:35 h)“
    const stunden = Math.floor(rechnung.zeit / 60);
    const restMinuten = String(Math.round(rechnung.zeit % 60)).padStart(2, "0");
    document.getElementById("vorschau-zeit").textContent = `${minuten(rechnung.zeit)} (${stunden}:${restMinuten} h)`;
    document.getElementById("vorschau-kosten").textContent = `${zahl(rechnung.kosten, 2)} €`;
    document.getElementById("vorschau-stueck").textContent = anzahl > 0 ? `${zahl(rechnung.kosten / anzahl, 2)} €` : "–";
  }

  // -------------------------------------------------------------------
  // Eingaben: Vorschau sofort neu rechnen
  // -------------------------------------------------------------------

  artikelAuswahl.addEventListener("change", () => {
    zertifikateZeigen();   // anderer Artikel: andere Zertifikate
    vorschau();
  });
  zertifikatFeld.addEventListener("change", vorschau);
  formular.menge.addEventListener("input", vorschau);

  // -------------------------------------------------------------------
  // Speichern: Knöpfe „Speichern“ und „Speichern und freigeben“
  // -------------------------------------------------------------------

  formular.addEventListener("submit", (ereignis) => {
    ereignis.preventDefault();
    const gewaehlt = gewaehlterArtikel();
    const anzahl = Math.floor(Number(formular.menge.value));

    // Welcher Knopf? „Speichern und freigeben“ hat value="freigeben"
    const freigeben = ereignis.submitter && ereignis.submitter.value === "freigeben";

    // Nächste Auftragsnummer nach FA-1006, der höchsten in den Beispieldaten.
    // Die Nummer eines gelöschten Auftrags wird nicht neu vergeben.
    const laufend = Math.max(1006, Number(lesen(SPEICHER_NUMMER, 1006))) + 1;
    schreiben(SPEICHER_NUMMER, laufend);
    const nummer = "FA-" + laufend;

    const auftrag = {
      nummer: nummer,
      artikelnummer: gewaehlt.nummer,
      artikel: gewaehlt.nummer + " " + gewaehlt.bezeichnung,
      menge: anzahl,
      liefertermin: formular.liefertermin.value,
      kunde: formular.kunde.value.trim(),
      bemerkung: formular.bemerkung.value.trim(),
      status: freigeben ? "freigegeben" : "angelegt",
      zertifikate: gewaehlteZertifikate(),
      arbeitsgaenge: gewaehlt.plan.length,
      sollZeit: vorkalkulation(gewaehlt, anzahl).zeit,
      plan: arbeitsplanKopie(gewaehlt),   // Kopie: spätere Änderungen am Arbeitsplan betreffen den Auftrag nicht
      zuordnungen: {},                    // Werker je Arbeitsgang, siehe auftrag-detail.js
      angelegtAm: new Date().toISOString(),
      angelegtVon: angemeldeterName(),
      freigegebenAm: freigeben ? new Date().toISOString() : null,
    };

    // Neuen Auftrag vorne in die Liste und speichern
    const auftraege = lesen(SPEICHER_AUFTRAEGE, []);
    auftraege.unshift(auftrag);
    schreiben(SPEICHER_AUFTRAEGE, auftraege);

    // Zur Auftragsliste, dort ist der neue Auftrag hervorgehoben
    window.location.href = "auftraege.html?neu=" + nummer;
  });

  // Start
  zertifikateZeigen();
  vorschau();
}

// Start, nur wenn die angemeldete Rolle die Seite sehen darf (siehe prototyp.js)
if (seiteFreigegeben()) {
  auftragAnlegenSeite();
}
