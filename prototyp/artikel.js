// =====================================================================
// artikel.js – Seite „Artikel & Arbeitspläne“ (artikel.html)
// =====================================================================
// Die Arbeitsvorbereitung legt Artikel an und ordnet jedem Artikel seine Arbeitsschritte zu:
// Station, Arbeitsplatz, Rüstzeit, Stückzeit und Prüfmerkmale.
// Der Arbeitsplan sortiert sich immer nach dem Fertigungsfluss (Auslasern → … → Versand).
//
// Aufbau der Seite:
//   oben   die Liste aller Artikel        (#artikel-liste)
//   unten  das Formular für einen Artikel  (#artikel-formular) mit dem Arbeitsplan (#plan-zeilen)
//
// Gespeichert wird im Browser (siehe gemeinsam.js).

function artikelSeite() {
  // Elemente der Seite
  const liste = document.getElementById("artikel-liste");
  const listenMeldung = document.getElementById("artikel-liste-meldung");
  const formular = document.getElementById("artikel-formular");
  const titel = document.getElementById("formular-titel");
  const meldung = document.getElementById("artikel-meldung");
  const planZeilen = document.getElementById("plan-zeilen");

  // Zustand der Seite
  let artikel = alleArtikel();   // alle Artikel
  let bearbeitet = null;         // Index des Artikels im Formular, null = neuer Artikel
  let offenerSchritt = null;     // Arbeitsschritt, dessen Prüfmerkmale aufgeklappt sind

  // -------------------------------------------------------------------
  // Liste aller Artikel
  // -------------------------------------------------------------------

  function listeZeigen() {
    let html = "";

    artikel.forEach((eintrag, index) => {
      // Summen der Rüst- und Stückzeiten
      let ruesten = 0;
      let stueck = 0;
      eintrag.plan.forEach((schritt) => {
        ruesten += schritt.ruestzeit;
        stueck += schritt.stueckzeit;
      });

      // Ablauf als Text, z. B. „Auslasern → Umformen → Lackierung“
      const ablauf = eintrag.plan.map((schritt) => {
        const platz = arbeitsplatz(schritt.arbeitsplatz);
        return platz.ablauf ? `${platz.station} (${platz.ablauf})` : platz.station;
      }).join(" → ");

      const status = eintrag.aktiv ? "aktiv" : "inaktiv";
      const hervorgehoben = index === bearbeitet ? ' class="hervorgehoben"' : "";

      html += `
        <tr${hervorgehoben}>
          <td><strong>${text(eintrag.nummer)}</strong></td>
          <td>${text(eintrag.bezeichnung)}<br><span class="leise klein">${text(eintrag.art)}</span></td>
          <td>${text(eintrag.rohteil)}</td>
          <td class="klein">${ablauf ? text(ablauf) : '<span class="leise">noch keine Arbeitsschritte</span>'}</td>
          <td class="zahl">${minuten(ruesten)}</td>
          <td class="zahl">${minuten(stueck)}</td>
          <td><span class="badge ${status}">${status}</span></td>
          <td>
            <div class="knopfleiste" style="margin: 0; flex-wrap: nowrap;">
              <button type="button" class="btn btn-klein btn-sekundaer" data-bearbeiten="${index}">Bearbeiten</button>
              ${loeschKnopf("data-artikel-loeschen", index, auftraegeMitArtikel(eintrag.nummer))}
            </div>
          </td>
        </tr>`;
    });

    liste.innerHTML = html;
  }

  // Artikel löschen. Ist er der einzige Artikel eines eigenen Zertifikats, muss erst das Zertifikat weg.
  function artikelLoeschen(index) {
    const nummer = artikel[index].nummer;
    const zertifikate = alleZertifikate();

    const einzigerArtikel = zertifikate.find((z) => z.artikel.length === 1 && z.artikel[0] === nummer);
    if (einzigerArtikel) {
      meldungZeigen(listenMeldung, `${nummer} ist der einzige Artikel des Zertifikats ${einzigerArtikel.kuerzel}. `
        + "Bitte zuerst unter „Zertifikatsvorlagen“ das Zertifikat löschen oder ändern.", "fehler");
      return;
    }

    // Den Artikel aus allen Zertifikaten entfernen, samt seiner Prüfmerkmale
    zertifikate.forEach((zertifikat) => {
      zertifikat.artikel = zertifikat.artikel.filter((n) => n !== nummer);
      zertifikat.merkmale = zertifikat.merkmale.filter((m) => m.artikel !== nummer);
    });
    schreiben(SPEICHER_ZERTIFIKATE, zertifikate);

    // Artikel löschen und speichern
    const entfernt = artikel.splice(index, 1)[0];
    schreiben(SPEICHER_ARTIKEL, artikel);

    bearbeiten(artikel.length > 0 ? 0 : null);
    meldungZeigen(listenMeldung, `Artikel ${entfernt.nummer} ${entfernt.bezeichnung} wurde gelöscht.`);
  }

  // -------------------------------------------------------------------
  // Arbeitsplan im Formular
  // -------------------------------------------------------------------

  // Prüfmerkmal als kurzer Text, z. B. „Kantwinkel 90° ±1° (89 bis 91 °)“
  function merkmalText(merkmal) {
    if (merkmal.art === "messwert") {
      return `${text(merkmal.bezeichnung)} <span class="leise">(${zahl(merkmal.unten, 3)} bis ${zahl(merkmal.oben, 3)} ${text(merkmal.einheit || "")})</span>`;
    }
    return `${text(merkmal.bezeichnung)} <span class="leise">(Sichtprüfung)</span>`;
  }

  // Prüfmerkmale, die nur bei einem Zertifikat dazukommen (gepflegt unter „Zertifikatsvorlagen“)
  function zertifikatsMerkmale(ag) {
    const nummer = formular.nummer.value.trim().toUpperCase();
    const ergebnis = [];
    alleZertifikate().forEach((zertifikat) => {
      zertifikat.merkmale
        .filter((merkmal) => merkmal.artikel === nummer && merkmal.ag === ag)
        .forEach((merkmal) => ergebnis.push({ merkmal: merkmal, kuerzel: zertifikat.kuerzel }));
    });
    return ergebnis;
  }

  // Aufgeklappte Zeile unter einem Arbeitsschritt: seine Prüfmerkmale und ein Formular für ein neues
  function merkmalEditor(schritt, index) {
    const ag = agNummer(index);
    const eigene = schritt.pruefmerkmale || [];
    const zusatz = zertifikatsMerkmale(ag);

    // Vorhandene Prüfmerkmale mit Knopf „Entfernen“
    let vorhandene = '<p class="leise klein" style="margin: 0 0 0.3rem;">Noch keine Prüfmerkmale.</p>';
    if (eigene.length > 0) {
      vorhandene = eigene.map((merkmal, i) => `
        <p class="klein" style="margin: 0 0 0.3rem;">${merkmalText(merkmal)}
          <button type="button" class="btn btn-klein btn-gefahr" data-merkmal-entfernen="${i}">Entfernen</button>
        </p>`).join("");
    }

    // Hinweis auf die Prüfmerkmale der Zertifikate (werden dort gepflegt)
    let zertifikatsHinweis = "";
    if (zusatz.length > 0) {
      const liste = zusatz.map((z) => `<span class="badge freigegeben">${text(z.kuerzel)}</span> ${text(z.merkmal.bezeichnung)}`).join(", ");
      zertifikatsHinweis = `<p class="leise klein" style="margin: 0.5rem 0 0.3rem;">Nur bei Zertifikat (gepflegt unter <a href="zertifikate.html">Zertifikatsvorlagen</a>): ${liste}</p>`;
    }

    return `
      <tr class="hervorgehoben" data-editor="${index}">
        <td colspan="7">
          <p class="klein" style="margin: 0 0 0.5rem;"><strong>Prüfmerkmale von AG ${ag} ${text(schritt.arbeitsgang)}</strong>
            · prüft der Werker bei jedem Auftrag. Änderungen gelten für neue Aufträge.</p>
          ${vorhandene}
          ${zertifikatsHinweis}
          <div class="formular-raster" style="margin-top: 0.75rem;">
            <div class="feld"><label for="mm-bezeichnung">Neues Prüfmerkmal</label><input type="text" id="mm-bezeichnung" placeholder="z. B. Kantwinkel 90° ±1°"></div>
            <div class="feld"><label for="mm-art">Art</label>
              <select id="mm-art"><option value="messwert">Messwert mit Toleranz</option><option value="sichtpruefung">Sichtprüfung</option></select></div>
            <div class="feld" data-messwert><label for="mm-soll">Sollwert</label><input type="number" step="any" id="mm-soll"></div>
            <div class="feld" data-messwert><label for="mm-unten">untere Grenze</label><input type="number" step="any" id="mm-unten"></div>
            <div class="feld" data-messwert><label for="mm-oben">obere Grenze</label><input type="number" step="any" id="mm-oben"></div>
            <div class="feld" data-messwert><label for="mm-einheit">Einheit</label><input type="text" id="mm-einheit" value="mm" maxlength="10"></div>
          </div>
          <p class="hinweis fehler" id="mm-fehler" hidden></p>
          <div class="knopfleiste" style="margin: 0;">
            <button type="button" class="btn btn-klein btn-primaer" data-merkmal-hinzufuegen>Prüfmerkmal hinzufügen</button>
            <button type="button" class="btn btn-klein btn-sekundaer" data-merkmale-schliessen>Schließen</button>
          </div>
        </td>
      </tr>`;
  }

  // Arbeitsplan als Tabelle mit Eingabefeldern anzeigen, sortiert nach dem Fertigungsfluss
  function planZeigen(plan) {
    const sortiert = nachAblaufSortiert(plan);
    if (offenerSchritt !== null && offenerSchritt >= sortiert.length) {
      offenerSchritt = null;
    }

    if (sortiert.length === 0) {
      planZeilen.innerHTML = '<tr><td colspan="7" class="leise">Noch keine Arbeitsschritte. Unten eine Station hinzufügen.</td></tr>';
      return;
    }

    let html = "";
    sortiert.forEach((schritt, index) => {
      const eigene = schritt.pruefmerkmale || [];
      const zusatz = zertifikatsMerkmale(agNummer(index));

      // Spalte „Prüfmerkmale“: eigene und die der Zertifikate untereinander
      const merkmale = eigene.map((m) => text(m.bezeichnung))
        .concat(zusatz.map((z) => `<span class="badge freigegeben">${text(z.kuerzel)}</span> ${text(z.merkmal.bezeichnung)}`));
      const merkmalSpalte = merkmale.length > 0 ? merkmale.join("<br>") : '<span class="leise">keine</span>';

      // Die Prüfmerkmale merkt sich die Zeile als Text (JSON) in data-merkmale. planLesen() liest sie von dort.
      html += `
        <tr data-schritt="${index}" data-merkmale="${text(JSON.stringify(eigene))}">
          <td class="zahl">${agNummer(index)}</td>
          <td><input type="text" data-feld="arbeitsgang" value="${text(schritt.arbeitsgang)}" aria-label="Arbeitsgang" required style="min-width: 14rem;"></td>
          <td><select data-feld="arbeitsplatz" aria-label="Station und Arbeitsplatz" style="min-width: 15rem;">${arbeitsplatzAuswahl(schritt.arbeitsplatz)}</select></td>
          <td><input type="number" data-feld="ruestzeit" value="${schritt.ruestzeit}" min="0" step="1" aria-label="Rüstzeit" style="width: 5.5rem;"></td>
          <td><input type="number" data-feld="stueckzeit" value="${schritt.stueckzeit}" min="0" step="0.1" aria-label="Stückzeit" style="width: 5.5rem;"></td>
          <td class="klein" style="min-width: 12rem;">
            ${merkmalSpalte}
            <br><button type="button" class="btn btn-klein btn-sekundaer" data-merkmale-oeffnen="${index}">Prüfmerkmale</button>
          </td>
          <td><button type="button" class="btn btn-klein btn-gefahr" data-entfernen="${index}">Entfernen</button></td>
        </tr>`;

      if (index === offenerSchritt) {
        html += merkmalEditor(schritt, index);
      }
    });
    planZeilen.innerHTML = html;

    // Im Prüfmerkmal-Formular: Sollwert, Grenzen und Einheit nur beim Messwert zeigen
    const art = document.getElementById("mm-art");
    if (art) {
      art.addEventListener("change", () => {
        planZeilen.querySelectorAll("[data-messwert]").forEach((feld) => {
          feld.hidden = art.value !== "messwert";
        });
      });
    }
  }

  // Den Arbeitsplan so auslesen, wie er gerade in den Eingabefeldern steht
  function planLesen() {
    const zeilen = planZeilen.querySelectorAll("tr[data-schritt]");
    return Array.from(zeilen).map((zeile) => ({
      arbeitsgang: zeile.querySelector('[data-feld="arbeitsgang"]').value.trim(),
      arbeitsplatz: zeile.querySelector('[data-feld="arbeitsplatz"]').value,
      ruestzeit: Number(zeile.querySelector('[data-feld="ruestzeit"]').value) || 0,
      stueckzeit: Number(zeile.querySelector('[data-feld="stueckzeit"]').value) || 0,
      pruefmerkmale: JSON.parse(zeile.dataset.merkmale || "[]"),
    }));
  }

  // Eingaben des Prüfmerkmal-Formulars lesen. Bei einem Fehler kommt statt des Merkmals ein Fehlertext zurück.
  function neuesMerkmalLesen() {
    const wert = (id) => document.getElementById(id).value.trim();
    const zahlWert = (id) => (wert(id) === "" ? null : Number(wert(id)));

    const merkmal = { bezeichnung: wert("mm-bezeichnung"), art: wert("mm-art"), soll: null, unten: null, oben: null, einheit: "" };
    if (merkmal.art === "messwert") {
      merkmal.soll = zahlWert("mm-soll");
      merkmal.unten = zahlWert("mm-unten");
      merkmal.oben = zahlWert("mm-oben");
      merkmal.einheit = wert("mm-einheit");
    }

    // Prüfen wie in der App
    if (!merkmal.bezeichnung) {
      return { fehler: "Bitte eine Bezeichnung eintragen." };
    }
    if (merkmal.art === "messwert" && (merkmal.unten === null || merkmal.oben === null)) {
      return { fehler: "Bei einem Messwert bitte untere und obere Grenze eintragen." };
    }
    if (merkmal.art === "messwert" && merkmal.unten > merkmal.oben) {
      return { fehler: "Die untere Grenze liegt über der oberen." };
    }
    return { merkmal: merkmal };
  }

  // -------------------------------------------------------------------
  // Formular füllen: vorhandener Artikel (Index) oder neuer Artikel (null)
  // -------------------------------------------------------------------

  function bearbeiten(index) {
    bearbeitet = index;
    offenerSchritt = null;

    let eintrag;
    if (index === null) {
      eintrag = { nummer: "", bezeichnung: "", art: "Verkleidungsteil", rohteil: "Blech", aktiv: true, plan: [] };
      titel.textContent = "Neuer Artikel";
    } else {
      eintrag = artikel[index];
      titel.textContent = `Artikel bearbeiten: ${eintrag.nummer} ${eintrag.bezeichnung}`;
    }

    formular.nummer.value = eintrag.nummer;
    formular.bezeichnung.value = eintrag.bezeichnung;
    formular.art.value = eintrag.art;
    formular.rohteil.value = eintrag.rohteil;
    formular.aktiv.checked = eintrag.aktiv;

    planZeigen(eintrag.plan);
    meldung.hidden = true;
    listenMeldung.hidden = true;
    listeZeigen();
  }

  // -------------------------------------------------------------------
  // Klicks und Eingaben
  // -------------------------------------------------------------------

  // In der Artikelliste: „Bearbeiten“ und „Löschen“
  liste.addEventListener("click", (ereignis) => {
    const bearbeitenKnopf = ereignis.target.closest("[data-bearbeiten]");
    if (bearbeitenKnopf) {
      bearbeiten(Number(bearbeitenKnopf.dataset.bearbeiten));
      formular.scrollIntoView({ behavior: "smooth" });
    }

    const loeschenKnopf = ereignis.target.closest("[data-artikel-loeschen]");
    if (loeschenKnopf && loeschenBestaetigt(loeschenKnopf)) {
      artikelLoeschen(Number(loeschenKnopf.dataset.artikelLoeschen));
    }
  });

  // Knopf „+ Neuer Artikel“
  document.getElementById("neuer-artikel").addEventListener("click", () => {
    bearbeiten(null);
    formular.scrollIntoView({ behavior: "smooth" });
    formular.nummer.focus();
  });

  // Knöpfe im Arbeitsplan. Erst den aktuellen Stand lesen, ändern, dann neu anzeigen.
  planZeilen.addEventListener("click", (ereignis) => {
    const knopf = ereignis.target.closest("button");
    if (!knopf) {
      return;
    }
    const plan = planLesen();

    if (knopf.dataset.entfernen !== undefined) {
      // Arbeitsschritt entfernen
      plan.splice(Number(knopf.dataset.entfernen), 1);
      offenerSchritt = null;

    } else if (knopf.dataset.merkmaleOeffnen !== undefined) {
      // Prüfmerkmale auf- oder zuklappen
      const index = Number(knopf.dataset.merkmaleOeffnen);
      offenerSchritt = offenerSchritt === index ? null : index;

    } else if (knopf.dataset.merkmaleSchliessen !== undefined) {
      offenerSchritt = null;

    } else if (knopf.dataset.merkmalEntfernen !== undefined) {
      // Ein Prüfmerkmal des aufgeklappten Schritts entfernen
      plan[offenerSchritt].pruefmerkmale.splice(Number(knopf.dataset.merkmalEntfernen), 1);

    } else if (knopf.dataset.merkmalHinzufuegen !== undefined) {
      // Neues Prüfmerkmal prüfen und anhängen
      const ergebnis = neuesMerkmalLesen();
      if (ergebnis.fehler) {
        meldungZeigen(document.getElementById("mm-fehler"), ergebnis.fehler, "fehler");
        return;
      }
      plan[offenerSchritt].pruefmerkmale.push(ergebnis.merkmal);
    }

    planZeigen(plan);
  });

  // Anderer Arbeitsplatz gewählt: Der Schritt rückt an seine Stelle im Ablauf
  planZeilen.addEventListener("change", (ereignis) => {
    if (ereignis.target.dataset.feld === "arbeitsplatz") {
      offenerSchritt = null;
      planZeigen(planLesen());
    }
  });

  // Ein Knopf je Station („+ Auslasern“ …): fügt einen passenden Arbeitsschritt hinzu
  const stationsKnoepfe = document.getElementById("stationen");
  stationsKnoepfe.innerHTML = STATIONEN.map((eintrag, index) =>
    `<button type="button" class="btn btn-klein btn-sekundaer" data-station="${index}">+ ${text(eintrag.station)}</button>`).join("");

  stationsKnoepfe.addEventListener("click", (ereignis) => {
    const knopf = ereignis.target.closest("[data-station]");
    if (!knopf) {
      return;
    }
    const vorlage = STATIONEN[Number(knopf.dataset.station)];
    const plan = planLesen();
    plan.push({ arbeitsgang: vorlage.arbeitsgang, arbeitsplatz: vorlage.arbeitsplatz, ruestzeit: 0, stueckzeit: 0, pruefmerkmale: [] });
    offenerSchritt = null;
    planZeigen(plan);
  });

  // Formular absenden: prüfen und speichern
  formular.addEventListener("submit", (ereignis) => {
    ereignis.preventDefault();   // Seite nicht neu laden
    const nummer = formular.nummer.value.trim().toUpperCase();
    const plan = nachAblaufSortiert(planLesen());

    // Prüfen: Artikelnummer nur einmal, mindestens ein Arbeitsschritt
    const doppelt = artikel.some((eintrag, index) => eintrag.nummer === nummer && index !== bearbeitet);
    if (doppelt) {
      meldungZeigen(meldung, `Die Artikelnummer ${nummer} gibt es schon.`, "fehler");
      return;
    }
    if (plan.length === 0) {
      meldungZeigen(meldung, "Bitte mindestens einen Arbeitsschritt zuordnen.", "fehler");
      return;
    }

    const eintrag = {
      nummer: nummer,
      bezeichnung: formular.bezeichnung.value.trim(),
      art: formular.art.value,
      rohteil: formular.rohteil.value.trim(),
      aktiv: formular.aktiv.checked,
      plan: plan,
    };

    // Neuer Artikel hinten anhängen, sonst den bearbeiteten ersetzen
    if (bearbeitet === null) {
      artikel.push(eintrag);
      bearbeitet = artikel.length - 1;
    } else {
      artikel[bearbeitet] = eintrag;
    }
    schreiben(SPEICHER_ARTIKEL, artikel);

    titel.textContent = `Artikel bearbeiten: ${eintrag.nummer} ${eintrag.bezeichnung}`;
    meldungZeigen(meldung, `Gespeichert. Arbeitsplan und Prüfmerkmale gelten für alle neuen Aufträge über ${eintrag.nummer}.`);
    listeZeigen();
  });

  // Knopf „Beispieldaten laden“: eigenen Stand verwerfen
  document.getElementById("beispiel-laden").addEventListener("click", () => {
    schreiben(SPEICHER_ARTIKEL, null);
    artikel = alleArtikel();
    bearbeiten(0);
  });

  // Start: den ersten Artikel zeigen
  bearbeiten(0);
}

// Start, nur wenn die angemeldete Rolle die Seite sehen darf (siehe prototyp.js)
if (seiteFreigegeben()) {
  artikelSeite();
}
