// =====================================================================
// auftraege.js – Seite „Aufträge“ (auftraege.html)
// =====================================================================
// Die Beispielaufträge stehen fest im HTML. Dieses Skript ergänzt:
// 1. neu angelegte Aufträge oben in der Tabelle
// 2. Löschen von Aufträgen, an denen noch niemand gearbeitet hat
// 3. den Filter: Suche links, Status als Knöpfe mit Anzahl

function auftraegeSeite() {
  const tabelle = document.getElementById("auftrags-liste");
  const meldung = document.getElementById("auftraege-meldung");
  const neu = new URLSearchParams(window.location.search).get("neu");   // gerade angelegter Auftrag
  const geloescht = lesen(SPEICHER_GELOESCHT, []);

  // -------------------------------------------------------------------
  // Beispielaufträge: gelöschte ausblenden, noch nicht gestartete bekommen „Löschen“
  // -------------------------------------------------------------------

  tabelle.querySelectorAll("tr").forEach((zeile) => {
    const nummer = zeile.querySelector("strong").textContent.trim();
    const beispiel = BEISPIEL_AUFTRAEGE.find((auftrag) => auftrag.nummer === nummer);

    if (geloescht.includes(nummer)) {
      zeile.remove();
    } else if (beispiel && beispiel.loeschbar) {
      zeile.lastElementChild.insertAdjacentHTML("beforeend", " " + loeschKnopf("data-auftrag-loeschen", nummer, [], "auftrag.anlegen"));
    }
  });

  // -------------------------------------------------------------------
  // Neu angelegte Aufträge oben einfügen
  // -------------------------------------------------------------------

  // Spalte „Aktueller Prozess“ eines neuen Auftrags: Er steht noch beim ersten Arbeitsgang
  function prozessZelle(auftrag) {
    const artikel = alleArtikel().find((eintrag) => eintrag.nummer === auftrag.artikelnummer);
    const erster = artikel ? nachAblaufSortiert(artikel.plan)[0] : null;
    const platz = erster ? arbeitsplatz(erster.arbeitsplatz) : null;
    const bereit = auftrag.status === "freigegeben";

    let arbeitsgang = "";
    if (erster) {
      arbeitsgang = "AG 10 " + text(erster.arbeitsgang) + (platz ? " · " + text(platz.bezeichnung) : "");
    }

    return `
      <td class="prozess">
        <strong>${text(platz ? platz.station : "–")}</strong>
        <span class="badge ${bereit ? "erledigt" : "offen"}">${bereit ? "bereit" : "noch nicht freigegeben"}</span><br>
        <span class="klein">${arbeitsgang}</span>
        <div class="balken"><span style="width: 0%;"></span></div>
        <span class="leise klein">0 von ${auftrag.arbeitsgaenge} AG erledigt</span>
      </td>`;
  }

  // Älteste zuerst einfügen, jeweils ganz oben: So steht der neueste am Ende ganz oben
  lesen(SPEICHER_AUFTRAEGE, []).slice().reverse().forEach((auftrag) => {
    const zeile = document.createElement("tr");
    if (auftrag.nummer === neu) {
      zeile.className = "hervorgehoben";
    }

    let zertifikate = "";
    if (auftrag.zertifikate && auftrag.zertifikate.length > 0) {
      zertifikate = `<br><span class="leise klein">Zertifikat: ${text(auftrag.zertifikate.join(", "))}</span>`;
    }

    zeile.innerHTML = `
      <td><strong>${text(auftrag.nummer)}</strong> <span class="leise klein">neu</span></td>
      <td>${text(auftrag.artikel)}${zertifikate}</td>
      <td>${auftrag.kunde ? text(auftrag.kunde) : "–"}</td>
      <td class="zahl">${auftrag.menge}</td>
      <td>${datumText(auftrag.liefertermin)}</td>
      <td><span class="badge ${auftrag.status}">${auftrag.status}</span></td>
      ${prozessZelle(auftrag)}
      <td class="zahl">${minuten(auftrag.sollZeit)}</td>
      <td class="zahl">–</td>
      <td>
        <a class="btn btn-klein btn-sekundaer" href="auftrag-detail.html?nr=${encodeURIComponent(auftrag.nummer)}">Details</a>
        ${loeschKnopf("data-auftrag-loeschen", auftrag.nummer, [], "auftrag.anlegen")}
      </td>`;
    tabelle.prepend(zeile);
  });

  rechteAnwenden(tabelle);   // „Löschen“ nur für Rollen mit dem Recht auftrag.anlegen

  // -------------------------------------------------------------------
  // Meldung über der Tabelle
  // -------------------------------------------------------------------

  // satz: z. B. „Auftrag FA-1007 wurde angelegt.“ Dazu der Hinweis, dass nur dieser Browser speichert.
  function hinweisZeigen(satz) {
    const geaendert = lesen(SPEICHER_AUFTRAEGE, []).length > 0 || lesen(SPEICHER_GELOESCHT, []).length > 0;
    meldung.hidden = !satz && !geaendert;

    let html = satz ? `<p><strong>${text(satz)}</strong></p>` : "";
    if (geaendert) {
      html += '<p class="klein">Angelegte und gelöschte Aufträge speichert im Prototyp nur dieser Browser. '
        + '<a href="auftraege.html" id="auftraege-zuruecksetzen">Beispieldaten wiederherstellen</a></p>';
    }
    meldung.innerHTML = html;

    // Link „Beispieldaten wiederherstellen“: eigene Aufträge und Löschungen vergessen
    const zuruecksetzen = document.getElementById("auftraege-zuruecksetzen");
    if (zuruecksetzen) {
      zuruecksetzen.addEventListener("click", () => {
        schreiben(SPEICHER_AUFTRAEGE, null);
        schreiben(SPEICHER_GELOESCHT, null);
        schreiben(SPEICHER_NUMMER, null);
      });
    }
  }

  // -------------------------------------------------------------------
  // Auftrag löschen
  // -------------------------------------------------------------------

  tabelle.addEventListener("click", (ereignis) => {
    const knopf = ereignis.target.closest("[data-auftrag-loeschen]");
    if (!knopf || !loeschenBestaetigt(knopf)) {
      return;
    }
    const nummer = knopf.dataset.auftragLoeschen;

    if (BEISPIEL_AUFTRAEGE.some((auftrag) => auftrag.nummer === nummer)) {
      // Beispielauftrag: nur merken, dass er gelöscht ist (er steht ja fest im HTML)
      schreiben(SPEICHER_GELOESCHT, lesen(SPEICHER_GELOESCHT, []).concat(nummer));
    } else {
      // Eigener Auftrag: aus dem Speicher entfernen
      schreiben(SPEICHER_AUFTRAEGE, lesen(SPEICHER_AUFTRAEGE, []).filter((auftrag) => auftrag.nummer !== nummer));
    }

    knopf.closest("tr").remove();
    hinweisZeigen(`Auftrag ${nummer} wurde gelöscht.`);
    filter.anwenden();   // Anzahl an den Status-Knöpfen aktualisieren
  });

  // Start
  const filter = auftragsFilter(tabelle);
  hinweisZeigen(neu ? `Auftrag ${neu} wurde angelegt. Die Arbeitsgänge kommen aus dem Arbeitsplan des Artikels.` : "");
}

// =====================================================================
// Filter: Suche links, rechts der Status als Knöpfe mit Anzahl
// =====================================================================
// Gibt { anwenden } zurück, damit die Seite den Filter nach dem Löschen neu anwenden kann.

function auftragsFilter(tabelle) {
  const formular = document.getElementById("auftrag-filter");
  const ergebnis = document.getElementById("filter-ergebnis");
  const zuruecksetzenKnopf = document.getElementById("filter-zuruecksetzen");
  const knoepfe = Array.from(formular.querySelectorAll("[data-status]"));
  const OFFEN = ["angelegt", "freigegeben", "in_arbeit", "messen"];   // weder fertig noch storniert

  // Für die Suche: Groß-/Kleinschreibung, Leerzeichen und Bindestriche egal. „fa1002“ findet FA-1002.
  function normal(wert) {
    return wert.toLowerCase().replace(/[\s-]/g, "");
  }

  // Alle Auftragszeilen. Status und Suchtext jeder Zeile werden einmal ermittelt und an der Zeile gemerkt.
  function zeilen() {
    const alle = Array.from(tabelle.querySelectorAll("tr")).filter((zeile) => !zeile.dataset.leer);

    alle.forEach((zeile) => {
      if (!zeile.dataset.status) {
        // Status aus der Farbe des Badges in Spalte 6, z. B. class="badge in-arbeit" → "in_arbeit"
        const badge = zeile.cells[5].querySelector(".badge");
        const klasse = badge ? Array.from(badge.classList).find((k) => k !== "badge") : "";
        zeile.dataset.status = (klasse || "").replace("-", "_");

        // Suchtext aus Auftrag, Artikel und Kunde (Spalten 1 bis 3)
        const inhalt = Array.from(zeile.cells).slice(0, 3).map((zelle) => zelle.textContent).join(" ");
        zeile.dataset.suchtext = normal(inhalt);
      }
    });
    return alle;
  }

  // Passt eine Zeile zum gewählten Status-Knopf? leer = alle, „offen“ = alle offenen
  function passtStatus(zeile, status) {
    if (status === "") {
      return true;
    }
    if (status === "offen") {
      return OFFEN.includes(zeile.dataset.status);
    }
    return zeile.dataset.status === status;
  }

  // Filter anwenden: Zeilen ein- und ausblenden, Knöpfe und Anzahl aktualisieren
  function anwenden() {
    const suche = normal(formular.suche.value);
    const status = formular.status.value;
    const alle = zeilen();

    // 1. Zeilen ein- und ausblenden
    let sichtbar = 0;
    alle.forEach((zeile) => {
      const passt = passtStatus(zeile, status) && (!suche || zeile.dataset.suchtext.includes(suche));
      zeile.hidden = !passt;
      if (passt) {
        sichtbar++;
      }
    });

    // 2. Knöpfe: gewählter Status hervorgehoben, Anzahl über alle Aufträge
    knoepfe.forEach((knopf) => {
      const aktiv = knopf.dataset.status === status;
      knopf.classList.toggle("btn-primaer", aktiv);
      knopf.classList.toggle("btn-sekundaer", !aktiv);
      knopf.setAttribute("aria-pressed", aktiv ? "true" : "false");
      knopf.querySelector(".anzahl").textContent = alle.filter((zeile) => passtStatus(zeile, knopf.dataset.status)).length;
    });

    // 3. Keine Treffer: Hinweiszeile zeigen
    let leer = tabelle.querySelector("[data-leer]");
    if (sichtbar === 0 && !leer) {
      leer = document.createElement("tr");
      leer.dataset.leer = "1";
      leer.innerHTML = '<td colspan="10" class="leise">Kein Auftrag passt zum Filter.</td>';
      tabelle.append(leer);
    } else if (sichtbar > 0 && leer) {
      leer.remove();
    }

    // 4. „3 von 10 Aufträgen“ und Knopf „Filter zurücksetzen“
    const gefiltert = suche || status;
    ergebnis.textContent = gefiltert ? `${sichtbar} von ${alle.length} Aufträgen` : `Alle ${alle.length} Aufträge`;
    zuruecksetzenKnopf.hidden = !gefiltert;

    // 5. Filter in die Adresse schreiben, damit Zurück, Neuladen und Links ihn behalten
    try {
      const adresse = new URL(window.location.href);
      adresse.searchParams.delete("suche");
      adresse.searchParams.delete("status");
      if (formular.suche.value.trim()) {
        adresse.searchParams.set("suche", formular.suche.value.trim());
      }
      if (status) {
        adresse.searchParams.set("status", status);
      }
      history.replaceState(null, "", adresse);
    } catch (fehler) {
      // Bei einer lokal geöffneten Datei (file://) nicht möglich, der Filter wirkt trotzdem
    }
  }

  // Startwerte aus der Adresse, z. B. auftraege.html?status=offen
  const parameter = new URLSearchParams(window.location.search);
  formular.suche.value = parameter.get("suche") || "";
  const statusAusAdresse = parameter.get("status");
  formular.status.value = knoepfe.some((knopf) => knopf.dataset.status === statusAusAdresse) ? statusAusAdresse : "";

  // Klick auf einen Status-Knopf
  knoepfe.forEach((knopf) => {
    knopf.addEventListener("click", () => {
      formular.status.value = knopf.dataset.status;
      anwenden();
    });
  });

  // Tippen in der Suche filtert sofort, Enter lädt die Seite nicht neu
  formular.suche.addEventListener("input", anwenden);
  formular.addEventListener("submit", (ereignis) => {
    ereignis.preventDefault();
    anwenden();
  });

  // Knopf „Filter zurücksetzen“
  zuruecksetzenKnopf.addEventListener("click", () => {
    formular.suche.value = "";
    formular.status.value = "";
    anwenden();
  });

  anwenden();
  return { anwenden: anwenden };
}

// Start, nur wenn die angemeldete Rolle die Seite sehen darf (siehe prototyp.js)
if (seiteFreigegeben()) {
  auftraegeSeite();
}
