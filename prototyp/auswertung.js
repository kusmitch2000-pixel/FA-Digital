// =====================================================================
// auswertung.js – Seite „Auswertung“ (auswertung.html)
// =====================================================================
// Soll-Ist-Vergleich aller abgeschlossenen Aufträge in einem Zeitraum, wahlweise nur für einen Artikel:
// 1. Tabelle der Aufträge mit Kosten und Abweichung
// 2. Zeitabweichung je Arbeitsplatz mit Hinweis auf den größten Ausreißer
// 3. CSV-Export der Auswahl
// Die Unterbrechungen nach Grund stehen fest im HTML.
//
// Daten aus daten.js (ABGESCHLOSSENE_AUFTRAEGE), Rechnung in gemeinsam.js (nachkalkulation).

// Erklärung je Arbeitsplatz für den Hinweis unter der Tabelle (nur für die Beispieldaten)
const ERKLAERUNG = {
  "AP-20": 'vor allem weil das Rüsten beim Kanten der V-410 länger dauert. Der <a href="artikel.html#abgleich">Arbeitsplan von V-410</a> schlägt deshalb eine neue Rüstzeit vor.',
  "AP-40": "vor allem beim Drehen des F-310: Bearbeiten 65 statt 60 min, Rüsten 27 statt 25 min.",
  "AP-60": "vor allem weil das Lackieren der V-410 länger dauert.",
};

function auswertungSeite() {
  const filter = document.getElementById("filter-form");
  const von = document.getElementById("von");
  const bis = document.getElementById("bis");
  const artikelAuswahl = document.getElementById("artikel");

  // -------------------------------------------------------------------
  // Auswahl: welche Aufträge passen zu Zeitraum und Artikel?
  // -------------------------------------------------------------------

  function gewaehlteAuftraege() {
    return ABGESCHLOSSENE_AUFTRAEGE.filter((auftrag) => {
      if (artikelAuswahl.value && auftrag.artikel !== artikelAuswahl.value) {
        return false;
      }
      // Datum als Text „2026-09-18“: Texte lassen sich in dieser Form direkt vergleichen
      if (von.value && auftrag.abschluss < von.value) {
        return false;
      }
      if (bis.value && auftrag.abschluss > bis.value) {
        return false;
      }
      return true;
    });
  }

  // -------------------------------------------------------------------
  // 1. Tabelle der Aufträge
  // -------------------------------------------------------------------

  function auftraegeZeigen(liste) {
    const tbody = document.getElementById("auftrags-liste");
    const tfoot = document.getElementById("auftrags-summe");
    const artikelText = artikelAuswahl.selectedOptions[0].textContent;
    document.getElementById("auftraege-titel").textContent =
      artikelAuswahl.value ? `Aufträge im Zeitraum: ${artikelText}` : "Aufträge im Zeitraum";

    if (liste.length === 0) {
      tbody.innerHTML = '<tr><td colspan="9" class="leise">Keine abgeschlossenen Aufträge für diese Auswahl.</td></tr>';
      tfoot.innerHTML = "";
      return;
    }

    // Eine Zeile je Auftrag, dabei die Summen mitzählen
    let summeSoll = 0;
    let summeIst = 0;
    tbody.innerHTML = liste.map((auftrag) => {
      const r = nachkalkulation(auftrag);
      summeSoll += r.sollKosten;
      summeIst += r.istKosten;
      return `
        <tr>
          <td><a href="nachkalkulation.html?auftrag=${auftrag.nummer}">${auftrag.nummer}</a></td>
          <td>${auftrag.artikel}</td>
          <td class="zahl">${auftrag.gut} / ${auftrag.ausschuss}</td>
          <td>${datumText(auftrag.abschluss)}</td>
          <td class="zahl">${euro(r.sollKosten)}</td>
          <td class="zahl">${euro(r.istKosten)}</td>
          <td class="zahl"><span class="ampel ${r.ampel}"></span><span class="${abweichungsKlasse(r.kostenAbweichung)}">${mitVorzeichen(r.kostenAbweichung, 1, " %")}</span></td>
          <td class="zahl">${euro(r.sollJeStueck)} / ${euro(r.istJeGutstueck)}</td>
          <td><span class="badge ${auftrag.status}">${auftrag.status}</span></td>
        </tr>`;
    }).join("");

    // Summenzeile
    const abweichung = abweichungProzent(summeSoll, summeIst);
    tfoot.innerHTML = `
      <tr>
        <td colspan="4">Summe</td>
        <td class="zahl">${euro(summeSoll)}</td>
        <td class="zahl">${euro(summeIst)}</td>
        <td class="zahl"><span class="${abweichungsKlasse(abweichung)}">${mitVorzeichen(abweichung, 1, " %")}</span></td>
        <td colspan="2"></td>
      </tr>`;
  }

  // -------------------------------------------------------------------
  // 2. Zeitabweichung je Arbeitsplatz (wie die Sicht v_zeitabweichung_arbeitsplatz)
  // -------------------------------------------------------------------

  function arbeitsplaetzeZeigen(liste) {
    const tbody = document.getElementById("ap-liste");
    const hinweis = document.getElementById("ap-hinweis");

    // Soll- und Ist-Zeit je Arbeitsplatz über alle gewählten Aufträge zusammenzählen
    const summen = {};
    liste.forEach((auftrag) => {
      auftrag.arbeitsgaenge.forEach((ag) => {
        if (!summen[ag.platz]) {
          summen[ag.platz] = { nummer: ag.platz, name: ag.platzName, soll: 0, ist: 0 };
        }
        summen[ag.platz].soll += ag.sollRuesten + ag.sollBearbeiten;
        summen[ag.platz].ist += ag.istRuesten + ag.istBearbeiten;
      });
    });

    // Nach Arbeitsplatznummer sortieren (AP-10, AP-20 …)
    const plaetze = Object.values(summen).sort((a, b) => a.nummer.localeCompare(b.nummer));

    if (plaetze.length === 0) {
      tbody.innerHTML = '<tr><td colspan="5" class="leise">Keine Zeiten für diese Auswahl.</td></tr>';
      hinweis.hidden = true;
      return;
    }

    tbody.innerHTML = plaetze.map((platz) => {
      const abweichung = abweichungProzent(platz.soll, platz.ist);
      const farbe = ampel(platz.soll, platz.ist);
      return `
        <tr>
          <td>${platz.name} (${platz.nummer})</td>
          <td class="zahl">${platz.soll} min</td>
          <td class="zahl">${platz.ist} min</td>
          <td class="zahl ${abweichungsKlasse(abweichung)}">${mitVorzeichen(abweichung, 1, " %")}</td>
          <td><span class="ampel ${farbe}"></span>${BEWERTUNG[farbe]}</td>
        </tr>`;
    }).join("");

    // Hinweis auf den Arbeitsplatz mit der größten Abweichung, wenn sie über 5 % liegt
    let groesste = null;
    plaetze.forEach((platz) => {
      if (!groesste || abweichungProzent(platz.soll, platz.ist) > abweichungProzent(groesste.soll, groesste.ist)) {
        groesste = platz;
      }
    });
    const abweichung = abweichungProzent(groesste.soll, groesste.ist);

    if (abweichung > 5) {
      hinweis.innerHTML = `<p>An der ${groesste.name} liegt die Ist-Zeit ${zahl(abweichung, 1)} % über Plan, ${ERKLAERUNG[groesste.nummer] || ""}</p>`;
      hinweis.hidden = false;
    } else {
      hinweis.hidden = true;
    }
  }

  // -------------------------------------------------------------------
  // Alles neu anzeigen, wenn sich die Auswahl ändert
  // -------------------------------------------------------------------

  function aktualisieren() {
    const liste = gewaehlteAuftraege();
    auftraegeZeigen(liste);
    arbeitsplaetzeZeigen(liste);

    // Hinweis bei den Unterbrechungen: Sie sind nicht nach Artikel aufgeteilt
    document.getElementById("unterbrechung-hinweis").hidden = !artikelAuswahl.value;

    // Links auf Seiten, die die Rolle nicht sehen darf, entfernen (prototyp.js)
    fremdeLinksEntfernen(document.querySelector("main.inhalt"));

    // Auswahl in die Adresse schreiben, z. B. auswertung.html?artikel=F-310 (geht bei file:// nicht)
    try {
      const parameter = new URLSearchParams();
      if (artikelAuswahl.value) {
        parameter.set("artikel", artikelAuswahl.value);
      }
      if (von.value) {
        parameter.set("von", von.value);
      }
      if (bis.value) {
        parameter.set("bis", bis.value);
      }
      history.replaceState(null, "", "?" + parameter.toString());
    } catch (fehler) {
      // Seite lokal geöffnet: Die Anzeige funktioniert trotzdem
    }
  }

  // Jede Änderung an Artikel oder Datum zeigt sofort das neue Ergebnis
  [artikelAuswahl, von, bis].forEach((feld) => feld.addEventListener("change", aktualisieren));
  filter.addEventListener("submit", (ereignis) => {
    ereignis.preventDefault();   // Seite nicht neu laden
    aktualisieren();
  });

  // -------------------------------------------------------------------
  // 3. CSV-Export der Auswahl
  // -------------------------------------------------------------------

  document.getElementById("export-form").addEventListener("submit", (ereignis) => {
    ereignis.preventDefault();
    const zeilen = [["Auftrag", "Artikel", "Gut", "Ausschuss", "Abschluss", "Soll-Kosten", "Ist-Kosten", "Abweichung %", "Soll je Stück", "Ist je Gutstück", "Status"]];
    gewaehlteAuftraege().forEach((auftrag) => {
      const r = nachkalkulation(auftrag);
      zeilen.push([auftrag.nummer, auftrag.artikel, auftrag.gut, auftrag.ausschuss, datumText(auftrag.abschluss),
        zahl(r.sollKosten, 2), zahl(r.istKosten, 2), zahl(r.kostenAbweichung, 1), zahl(r.sollJeStueck, 2), zahl(r.istJeGutstueck, 2), auftrag.status]);
    });
    csvHerunterladen(`Auswertung${artikelAuswahl.value ? "_" + artikelAuswahl.value : ""}.csv`, zeilen);
  });

  // Start: Auswahl aus der Adresse übernehmen, z. B. ?artikel=F-310
  const start = new URLSearchParams(window.location.search);
  if (start.get("artikel")) {
    artikelAuswahl.value = start.get("artikel");
    if (artikelAuswahl.selectedIndex < 0) {
      artikelAuswahl.value = "";   // unbekannter Artikel in der Adresse: alle zeigen
    }
  }
  if (start.get("von")) {
    von.value = start.get("von");
  }
  if (start.get("bis")) {
    bis.value = start.get("bis");
  }
  aktualisieren();
}

// Start, nur wenn die angemeldete Rolle die Seite sehen darf (siehe prototyp.js)
if (seiteFreigegeben()) {
  auswertungSeite();
}
