// =====================================================================
// arbeitsplaetze.js – Seite „Arbeitsplätze“ (arbeitsplaetze.html)
// =====================================================================
// Arbeitsplätze anlegen, bearbeiten und löschen: Nummer, Bezeichnung, Station, Kostenstelle, Stundensatz.
// Ein Arbeitsplatz, der noch in einem Arbeitsplan steht, lässt sich nicht löschen, nur auf inaktiv setzen.

function arbeitsplaetzeSeite() {
  // Elemente der Seite
  const liste = document.getElementById("platz-liste");
  const listenMeldung = document.getElementById("platz-liste-meldung");
  const formular = document.getElementById("platz-formular");
  const titel = document.getElementById("platz-titel");
  const meldung = document.getElementById("platz-meldung");
  const ablaufFeld = formular.querySelector("[data-ablauf]");   // „Drehen oder Fräsen“, nur bei der Zerspanung

  // Index des Arbeitsplatzes im Formular, null = neuer Arbeitsplatz.
  // Die Liste selbst ist ARBEITSPLAETZE aus gemeinsam.js.
  let bearbeitet = null;

  // Auswahl der Stationen im Formular
  formular.station.innerHTML = STATIONSFOLGE.map((station) => `<option value="${station}">${station}</option>`).join("");

  // -------------------------------------------------------------------
  // Hilfsfunktionen
  // -------------------------------------------------------------------

  // In welchen Arbeitsplänen ein Arbeitsplatz vorkommt, z. B. ["V-410", "V-420"]
  function verwendetIn(nummer) {
    return alleArtikel()
      .filter((artikel) => artikel.plan.some((schritt) => schritt.arbeitsplatz === nummer))
      .map((artikel) => artikel.nummer);
  }

  // Vorschlag für eine neue Nummer: die kleinste freie in Zehnerschritten, z. B. AP-80
  function naechsteNummer() {
    let nummer = 10;
    while (ARBEITSPLAETZE.some((platz) => platz.nummer === "AP-" + nummer)) {
      nummer += 10;
    }
    return "AP-" + nummer;
  }

  // Feld „Drehen oder Fräsen“ nur bei der Station Zerspanung zeigen
  function ablaufFeldAnpassen() {
    ablaufFeld.hidden = formular.station.value !== "Zerspanung";
  }

  // -------------------------------------------------------------------
  // Liste der Arbeitsplätze, sortiert nach dem Fertigungsfluss
  // -------------------------------------------------------------------

  function listeZeigen() {
    // Den ursprünglichen Index merken: Knöpfe brauchen ihn, auch wenn die Anzeige anders sortiert ist
    const sortiert = ARBEITSPLAETZE
      .map((platz, index) => ({ platz: platz, index: index }))
      .sort((a, b) => rangImAblauf(a.platz.nummer) - rangImAblauf(b.platz.nummer));

    let html = "";
    sortiert.forEach(({ platz, index }) => {
      const artikel = verwendetIn(platz.nummer);
      const status = platz.aktiv !== false ? "aktiv" : "inaktiv";
      const station = text(platz.station) + (platz.ablauf ? ` (${text(platz.ablauf)})` : "");

      html += `
        <tr${index === bearbeitet ? ' class="hervorgehoben"' : ""}>
          <td>${text(platz.nummer)}</td>
          <td>${text(platz.bezeichnung)}</td>
          <td>${station}</td>
          <td>${text(platz.kostenstelle || "–")}</td>
          <td class="zahl">${zahl(platz.stundensatz, 2)} €/h</td>
          <td><span class="badge ${status}">${status}</span></td>
          <td class="klein">${artikel.length > 0 ? text(artikel.join(", ")) : '<span class="leise">–</span>'}</td>
          <td>
            <div class="knopfleiste" style="margin: 0; flex-wrap: nowrap;">
              <button type="button" class="btn btn-klein btn-sekundaer" data-bearbeiten="${index}">Bearbeiten</button>
              ${loeschKnopf("data-platz-loeschen", index, artikel)}
            </div>
          </td>
        </tr>`;
    });

    liste.innerHTML = html;
  }

  // Löschen nur, wenn kein Arbeitsplan den Arbeitsplatz nutzt
  function loeschen(index) {
    const platz = ARBEITSPLAETZE[index];
    const artikel = verwendetIn(platz.nummer);

    if (artikel.length > 0) {
      meldungZeigen(listenMeldung, `${platz.nummer} steht noch in den Arbeitsplänen von ${artikel.join(", ")} und bleibt deshalb. `
        + "Über „Bearbeiten“ lässt er sich auf inaktiv setzen.", "fehler");
      return;
    }

    ARBEITSPLAETZE.splice(index, 1);
    schreiben(SPEICHER_ARBEITSPLAETZE, ARBEITSPLAETZE);
    meldung.hidden = true;
    bearbeiten(null);
    meldungZeigen(listenMeldung, `Arbeitsplatz ${platz.nummer} ${platz.bezeichnung} wurde gelöscht.`);
  }

  // -------------------------------------------------------------------
  // Formular füllen: vorhandener Arbeitsplatz (Index) oder neuer (null)
  // -------------------------------------------------------------------

  function bearbeiten(index) {
    bearbeitet = index;

    if (index === null) {
      titel.textContent = "Neuer Arbeitsplatz";
      formular.nummer.value = naechsteNummer();
      formular.bezeichnung.value = "";
      formular.station.value = "Auslasern";
      formular.ablauf.value = "";
      formular.kostenstelle.value = "";
      formular.stundensatz.value = "";
      formular.aktiv.checked = true;
    } else {
      const platz = ARBEITSPLAETZE[index];
      titel.textContent = "Arbeitsplatz bearbeiten: " + platz.nummer;
      formular.nummer.value = platz.nummer;
      formular.bezeichnung.value = platz.bezeichnung;
      formular.station.value = platz.station;
      formular.ablauf.value = platz.ablauf || "";
      formular.kostenstelle.value = platz.kostenstelle || "";
      formular.stundensatz.value = platz.stundensatz;
      formular.aktiv.checked = platz.aktiv !== false;
    }

    ablaufFeldAnpassen();
    listeZeigen();
  }

  // -------------------------------------------------------------------
  // Klicks und Eingaben
  // -------------------------------------------------------------------

  // In der Liste: „Bearbeiten“ und „Löschen“
  liste.addEventListener("click", (ereignis) => {
    const bearbeitenKnopf = ereignis.target.closest("[data-bearbeiten]");
    if (bearbeitenKnopf) {
      meldung.hidden = true;
      listenMeldung.hidden = true;
      bearbeiten(Number(bearbeitenKnopf.dataset.bearbeiten));
      formular.scrollIntoView({ behavior: "smooth" });
    }

    const loeschenKnopf = ereignis.target.closest("[data-platz-loeschen]");
    if (loeschenKnopf && loeschenBestaetigt(loeschenKnopf)) {
      loeschen(Number(loeschenKnopf.dataset.platzLoeschen));
    }
  });

  // Knopf „+ Neuer Arbeitsplatz“
  document.getElementById("neuer-platz").addEventListener("click", () => {
    meldung.hidden = true;
    bearbeiten(null);
    formular.scrollIntoView({ behavior: "smooth" });
    formular.bezeichnung.focus();
  });

  formular.station.addEventListener("change", ablaufFeldAnpassen);

  // Formular absenden: prüfen und speichern
  formular.addEventListener("submit", (ereignis) => {
    ereignis.preventDefault();
    const nummer = formular.nummer.value.trim().toUpperCase();
    const satz = Number(formular.stundensatz.value);
    const vorher = bearbeitet === null ? null : ARBEITSPLAETZE[bearbeitet];

    // Prüfen: Nummer nur einmal, Stundensatz größer 0
    const doppelt = ARBEITSPLAETZE.some((platz, index) => platz.nummer === nummer && index !== bearbeitet);
    if (doppelt) {
      meldungZeigen(meldung, `Die Nummer ${nummer} gibt es schon.`, "fehler");
      return;
    }
    if (!(satz > 0)) {
      meldungZeigen(meldung, "Bitte einen Stundensatz größer als 0 € eintragen.", "fehler");
      return;
    }

    const platz = {
      nummer: nummer,
      bezeichnung: formular.bezeichnung.value.trim(),
      station: formular.station.value,
      ablauf: formular.station.value === "Zerspanung" ? formular.ablauf.value : "",
      kostenstelle: formular.kostenstelle.value.trim(),
      stundensatz: Math.round(satz * 100) / 100,   // auf Cent gerundet
      aktiv: formular.aktiv.checked,
    };

    // Neue Nummer: auch in den Arbeitsplänen umstellen, damit die Schritte ihren Arbeitsplatz behalten
    if (vorher && vorher.nummer !== nummer) {
      const artikel = alleArtikel();
      artikel.forEach((eintrag) => {
        eintrag.plan.forEach((schritt) => {
          if (schritt.arbeitsplatz === vorher.nummer) {
            schritt.arbeitsplatz = nummer;
          }
        });
      });
      schreiben(SPEICHER_ARTIKEL, artikel);
    }

    // Neuer Arbeitsplatz anhängen, sonst den bearbeiteten ersetzen
    if (bearbeitet === null) {
      ARBEITSPLAETZE.push(platz);
      bearbeitet = ARBEITSPLAETZE.length - 1;
    } else {
      ARBEITSPLAETZE[bearbeitet] = platz;
    }
    schreiben(SPEICHER_ARBEITSPLAETZE, ARBEITSPLAETZE);
    titel.textContent = "Arbeitsplatz bearbeiten: " + platz.nummer;

    // Rückmeldung zusammensetzen
    let satzText = "Gespeichert.";
    if (vorher && vorher.stundensatz !== platz.stundensatz) {
      satzText += " Der neue Stundensatz gilt nur für neue Aufträge, laufende Aufträge behalten ihren Satz.";
    }

    const nochVerwendet = verwendetIn(platz.nummer);
    if (vorher && !platz.aktiv && nochVerwendet.length > 0) {
      // Inaktiv, aber noch in Arbeitsplänen: gelbe Warnung
      satzText += ` ${platz.nummer} ist jetzt inaktiv, steht aber noch in den Arbeitsplänen von ${nochVerwendet.join(", ")}. `
        + "Für neue Arbeitsschritte wird er nicht mehr angeboten.";
      meldungZeigen(meldung, satzText, "warnung");
    } else {
      if (!vorher) {
        satzText += ` ${platz.nummer} steht jetzt unter „Artikel & Arbeitspläne“ zur Auswahl.`;
      }
      meldungZeigen(meldung, satzText);
    }

    listeZeigen();
  });

  // Knopf „Beispieldaten wiederherstellen“: Liste leeren und mit Kopien der Beispiele füllen
  document.getElementById("plaetze-zuruecksetzen").addEventListener("click", () => {
    schreiben(SPEICHER_ARBEITSPLAETZE, null);
    ARBEITSPLAETZE.splice(0, ARBEITSPLAETZE.length, ...kopie(ARBEITSPLAETZE_BEISPIEL));
    meldung.hidden = true;
    bearbeiten(null);
  });

  // Start: leeres Formular für einen neuen Arbeitsplatz
  bearbeiten(null);
}

// Start, nur wenn die angemeldete Rolle die Seite sehen darf (siehe prototyp.js)
if (seiteFreigegeben()) {
  arbeitsplaetzeSeite();
}
