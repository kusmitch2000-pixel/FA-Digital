// =====================================================================
// zertifikate.js – Seite „Zertifikatsvorlagen“ (zertifikate.html)
// =====================================================================
// Welche Zertifikate ein Kunde bei der Auftragsanlage fordern kann.
// - Zertifikate nach DIN EN 10204 sind fest vorgegeben.
// - Eigene Zertifikate legt die Arbeitsvorbereitung an: für welche Artikel sie gelten
//   und welche Prüfmerkmale dann zusätzlich in die Checkliste des Werkers kommen.
// Die Meisterin sieht nur die Liste. Das Formular entfernt prototyp.js für sie.

function zertifikateSeite() {
  // Elemente der Seite
  const liste = document.getElementById("zertifikat-liste");
  const listenMeldung = document.getElementById("zertifikat-liste-meldung");
  const formular = document.getElementById("zertifikat-formular");
  const titel = document.getElementById("zertifikat-titel");
  const meldung = document.getElementById("zertifikat-meldung");
  const artikelFeld = document.getElementById("zertifikat-artikel");
  const merkmalZeilen = document.getElementById("merkmal-zeilen");

  // Zustand der Seite
  const artikel = alleArtikel();
  let zertifikate = alleZertifikate();
  let bearbeitet = null;   // Index des Zertifikats im Formular, null = neues Zertifikat

  // -------------------------------------------------------------------
  // Liste aller Zertifikate
  // -------------------------------------------------------------------

  // „V-410“ → „V-410 Seitenverkleidung Fräszentrum“
  function artikelName(nummer) {
    const eintrag = artikel.find((a) => a.nummer === nummer);
    return eintrag ? `${nummer} ${eintrag.bezeichnung}` : nummer;
  }

  function listeZeigen() {
    let html = "";

    zertifikate.forEach((zertifikat, index) => {
      const eigenes = zertifikat.herkunft === "eigenes";

      // Gilt für: ohne Artikelliste alle Artikel
      let giltFuer = "alle Artikel";
      if (zertifikat.artikel.length > 0) {
        giltFuer = zertifikat.artikel.map((nummer) => text(artikelName(nummer))).join("<br>");
      }

      // Knöpfe nur bei eigenen Zertifikaten, Norm-Zertifikate sind fest
      let knoepfe = '<span class="leise klein">Norm</span>';
      if (eigenes) {
        knoepfe = `
          <div class="knopfleiste" style="margin: 0; flex-wrap: nowrap;">
            <button type="button" class="btn btn-klein btn-sekundaer" data-recht-js="zertifikat.anlegen" data-bearbeiten="${index}">Bearbeiten</button>
            ${loeschKnopf("data-zertifikat-loeschen", index, auftraegeMitZertifikat(zertifikat.kuerzel), "zertifikat.anlegen")}
          </div>`;
      }

      html += `
        <tr${index === bearbeitet ? ' class="hervorgehoben"' : ""}>
          <td><strong>${text(zertifikat.kuerzel)}</strong></td>
          <td style="min-width: 16rem;">${text(zertifikat.bezeichnung)}<br><span class="leise klein">${text(zertifikat.beschreibung)}</span></td>
          <td><span class="badge ${eigenes ? "freigegeben" : "offen"}">${eigenes ? "eigenes" : text(zertifikat.herkunft)}</span></td>
          <td class="klein">${giltFuer}</td>
          <td class="zahl">${zertifikat.merkmale.length}</td>
          <td>${knoepfe}</td>
        </tr>`;
    });

    liste.innerHTML = html;
    rechteAnwenden(liste);   // Knöpfe für Rollen ohne Recht entfernen
  }

  // Meisterin: Es gibt kein Formular, nur die Liste anzeigen
  if (!formular) {
    listeZeigen();
    return;
  }

  // -------------------------------------------------------------------
  // Formular: Artikel und Prüfmerkmale des Zertifikats
  // -------------------------------------------------------------------

  // Angekreuzte Artikel
  function gewaehlteArtikel() {
    return Array.from(artikelFeld.querySelectorAll("input:checked")).map((feld) => feld.value);
  }

  // Ein Kästchen je Artikel
  function artikelZeigen(gewaehlt) {
    artikelFeld.innerHTML = artikel.map((eintrag) => `
      <label class="auswahl">
        <input type="checkbox" value="${text(eintrag.nummer)}"${gewaehlt.includes(eintrag.nummer) ? " checked" : ""}>
        ${text(eintrag.nummer + " " + eintrag.bezeichnung)} <span class="leise klein">(${text(eintrag.art)})</span>
      </label>`).join("");
  }

  // Auswahl der Arbeitsgänge eines Artikels, z. B. „AG 20 Kanten“
  function agAuswahl(artikelnummer, gewaehlt) {
    const eintrag = artikel.find((a) => a.nummer === artikelnummer);
    if (!eintrag) {
      return "";
    }
    return eintrag.plan.map((schritt, index) => {
      const ag = agNummer(index);
      return `<option value="${ag}"${ag === gewaehlt ? " selected" : ""}>AG ${ag} ${text(schritt.arbeitsgang)}</option>`;
    }).join("");
  }

  // Tabelle der Prüfmerkmale: eine Zeile mit Eingabefeldern je Merkmal
  function merkmaleZeigen(merkmale) {
    if (merkmale.length === 0) {
      merkmalZeilen.innerHTML = '<tr><td colspan="9" class="leise">Noch keine Prüfmerkmale. Ohne Prüfmerkmale bestätigt das Zertifikat nur die Lieferung.</td></tr>';
      return;
    }

    const auswahl = gewaehlteArtikel();
    let html = "";

    merkmale.forEach((merkmal, index) => {
      const sicht = merkmal.art === "sichtpruefung";
      const gesperrt = sicht ? " disabled" : "";   // Sichtprüfung: keine Zahlen

      // Zahlenfeld für Soll, untere und obere Grenze
      const zahlFeld = (feld, wert) => {
        const inhalt = wert === null || wert === undefined ? "" : wert;
        return `<input type="number" step="any" data-feld="${feld}" value="${inhalt}" style="width: 5.5rem;" aria-label="${feld}"${gesperrt}>`;
      };

      const artikelOptionen = auswahl.map((nummer) =>
        `<option value="${text(nummer)}"${nummer === merkmal.artikel ? " selected" : ""}>${text(nummer)}</option>`).join("");

      html += `
        <tr>
          <td><select data-feld="artikel" aria-label="Artikel">${artikelOptionen}</select></td>
          <td><select data-feld="ag" aria-label="Arbeitsgang">${agAuswahl(merkmal.artikel, merkmal.ag)}</select></td>
          <td><input type="text" data-feld="bezeichnung" value="${text(merkmal.bezeichnung)}" style="min-width: 12rem;" aria-label="Prüfmerkmal" required></td>
          <td><select data-feld="art" aria-label="Art">
            <option value="messwert"${sicht ? "" : " selected"}>Messwert</option>
            <option value="sichtpruefung"${sicht ? " selected" : ""}>Sichtprüfung</option>
          </select></td>
          <td>${zahlFeld("soll", merkmal.soll)}</td>
          <td>${zahlFeld("unten", merkmal.unten)}</td>
          <td>${zahlFeld("oben", merkmal.oben)}</td>
          <td><input type="text" data-feld="einheit" value="${text(merkmal.einheit || "")}" style="width: 4rem;" aria-label="Einheit"${gesperrt}></td>
          <td><button type="button" class="btn btn-klein btn-gefahr" data-entfernen="${index}">Entfernen</button></td>
        </tr>`;
    });

    merkmalZeilen.innerHTML = html;
  }

  // Prüfmerkmale so auslesen, wie sie gerade in den Eingabefeldern stehen
  function merkmaleLesen() {
    const zeilen = Array.from(merkmalZeilen.querySelectorAll("tr")).filter((zeile) => zeile.querySelector("input"));

    return zeilen.map((zeile) => {
      const wert = (feld) => zeile.querySelector(`[data-feld="${feld}"]`).value;
      const zahlWert = (feld) => (wert(feld) === "" ? null : Number(wert(feld)));
      const messwert = wert("art") === "messwert";

      return {
        artikel: wert("artikel"),
        ag: Number(wert("ag")),
        bezeichnung: wert("bezeichnung").trim(),
        art: wert("art"),
        // Eine Sichtprüfung hat keinen Sollwert, keine Grenzen und keine Einheit
        soll: messwert ? zahlWert("soll") : null,
        unten: messwert ? zahlWert("unten") : null,
        oben: messwert ? zahlWert("oben") : null,
        einheit: messwert ? wert("einheit").trim() : "",
      };
    });
  }

  // Formular füllen: vorhandenes Zertifikat (Index) oder neues (null)
  function bearbeiten(index) {
    bearbeitet = index;

    let zertifikat;
    if (index === null) {
      zertifikat = { kuerzel: "", bezeichnung: "", beschreibung: "", herkunft: "eigenes", artikel: [], merkmale: [] };
      titel.textContent = "Neues Zertifikat";
    } else {
      zertifikat = zertifikate[index];
      titel.textContent = `Zertifikat bearbeiten: ${zertifikat.kuerzel} ${zertifikat.bezeichnung}`;
    }

    formular.kuerzel.value = zertifikat.kuerzel;
    formular.bezeichnung.value = zertifikat.bezeichnung;
    formular.beschreibung.value = zertifikat.beschreibung;
    artikelZeigen(zertifikat.artikel);
    merkmaleZeigen(zertifikat.merkmale);

    listenMeldung.hidden = true;
    meldung.hidden = true;
    listeZeigen();
  }

  // -------------------------------------------------------------------
  // Klicks und Eingaben
  // -------------------------------------------------------------------

  // In der Liste: „Bearbeiten“ und „Löschen“
  liste.addEventListener("click", (ereignis) => {
    const bearbeitenKnopf = ereignis.target.closest("[data-bearbeiten]");
    if (bearbeitenKnopf) {
      bearbeiten(Number(bearbeitenKnopf.dataset.bearbeiten));
      formular.scrollIntoView({ behavior: "smooth" });
    }

    const loeschenKnopf = ereignis.target.closest("[data-zertifikat-loeschen]");
    if (loeschenKnopf && loeschenBestaetigt(loeschenKnopf)) {
      const entfernt = zertifikate.splice(Number(loeschenKnopf.dataset.zertifikatLoeschen), 1)[0];
      schreiben(SPEICHER_ZERTIFIKATE, zertifikate);
      bearbeiten(null);
      meldungZeigen(listenMeldung, `Zertifikat ${entfernt.kuerzel} ${entfernt.bezeichnung} wurde gelöscht.`);
    }
  });

  // Knopf „+ Neues Zertifikat“
  const neuKnopf = document.getElementById("neues-zertifikat");
  if (neuKnopf) {
    neuKnopf.addEventListener("click", () => {
      bearbeiten(null);
      formular.scrollIntoView({ behavior: "smooth" });
      formular.kuerzel.focus();
    });
  }

  // Artikel abgewählt: Seine Prüfmerkmale fallen weg
  artikelFeld.addEventListener("change", () => {
    const auswahl = gewaehlteArtikel();
    merkmaleZeigen(merkmaleLesen().filter((merkmal) => auswahl.includes(merkmal.artikel)));
  });

  // In der Prüfmerkmal-Tabelle: anderer Artikel → Arbeitsgang zurück auf AG 10; andere Art → Felder sperren
  merkmalZeilen.addEventListener("change", (ereignis) => {
    const feld = ereignis.target.dataset.feld;
    if (feld !== "artikel" && feld !== "art") {
      return;
    }
    const merkmale = merkmaleLesen();
    if (feld === "artikel") {
      const zeile = Array.from(merkmalZeilen.querySelectorAll("tr")).indexOf(ereignis.target.closest("tr"));
      merkmale[zeile].ag = 10;
    }
    merkmaleZeigen(merkmale);
  });

  // Knopf „Entfernen“ bei einem Prüfmerkmal
  merkmalZeilen.addEventListener("click", (ereignis) => {
    const knopf = ereignis.target.closest("[data-entfernen]");
    if (knopf) {
      const merkmale = merkmaleLesen();
      merkmale.splice(Number(knopf.dataset.entfernen), 1);
      merkmaleZeigen(merkmale);
    }
  });

  // Knopf „+ Prüfmerkmal“: neue leere Zeile für den ersten gewählten Artikel
  document.getElementById("merkmal-hinzufuegen").addEventListener("click", () => {
    const auswahl = gewaehlteArtikel();
    if (auswahl.length === 0) {
      meldungZeigen(meldung, "Bitte zuerst die Artikel auswählen, für die das Zertifikat gilt.", "fehler");
      return;
    }
    meldung.hidden = true;
    const merkmale = merkmaleLesen();
    merkmale.push({ artikel: auswahl[0], ag: 10, bezeichnung: "", art: "messwert", soll: null, unten: null, oben: null, einheit: "mm" });
    merkmaleZeigen(merkmale);
  });

  // Formular absenden: prüfen und speichern
  formular.addEventListener("submit", (ereignis) => {
    ereignis.preventDefault();
    const kuerzel = formular.kuerzel.value.trim().toUpperCase();
    const auswahl = gewaehlteArtikel();
    const merkmale = merkmaleLesen();

    // Prüfen: Kürzel nur einmal, mindestens ein Artikel, Messwerte mit gültigen Grenzen
    const doppelt = zertifikate.some((z, index) => z.kuerzel === kuerzel && index !== bearbeitet);
    if (doppelt) {
      meldungZeigen(meldung, `Das Kürzel ${kuerzel} gibt es schon.`, "fehler");
      return;
    }
    if (auswahl.length === 0) {
      meldungZeigen(meldung, "Bitte mindestens einen Artikel auswählen, für den das Zertifikat gilt.", "fehler");
      return;
    }
    const ohneGrenzen = merkmale.find((m) => m.art === "messwert" && (m.unten === null || m.oben === null || m.unten > m.oben));
    if (ohneGrenzen) {
      meldungZeigen(meldung, `Beim Messwert „${ohneGrenzen.bezeichnung || "ohne Namen"}“ fehlen die Toleranzgrenzen, oder die untere liegt über der oberen.`, "fehler");
      return;
    }

    const zertifikat = {
      kuerzel: kuerzel,
      bezeichnung: formular.bezeichnung.value.trim(),
      beschreibung: formular.beschreibung.value.trim(),
      herkunft: "eigenes",
      artikel: auswahl,
      merkmale: merkmale,
    };

    // Neues Zertifikat anhängen, sonst das bearbeitete ersetzen
    if (bearbeitet === null) {
      zertifikate.push(zertifikat);
      bearbeitet = zertifikate.length - 1;
    } else {
      zertifikate[bearbeitet] = zertifikat;
    }
    schreiben(SPEICHER_ZERTIFIKATE, zertifikate);

    titel.textContent = `Zertifikat bearbeiten: ${zertifikat.kuerzel} ${zertifikat.bezeichnung}`;
    meldungZeigen(meldung, `Gespeichert. Bei neuen Aufträgen über ${auswahl.join(", ")} kann ${zertifikat.kuerzel} jetzt gefordert werden, `
      + "die Prüfmerkmale kommen dann in die Checkliste.");
    listeZeigen();
  });

  // Knopf „Beispieldaten wiederherstellen“
  document.getElementById("zertifikate-zuruecksetzen").addEventListener("click", () => {
    schreiben(SPEICHER_ZERTIFIKATE, null);
    zertifikate = alleZertifikate();
    bearbeiten(null);
  });

  // Start: leeres Formular für ein neues Zertifikat
  bearbeiten(null);
}

// Start, nur wenn die angemeldete Rolle die Seite sehen darf (siehe prototyp.js)
if (seiteFreigegeben()) {
  zertifikateSeite();
}
