// =====================================================================
// nachkalkulation.js – Seite „Nachkalkulation“ (nachkalkulation.html)
// =====================================================================
// Soll-Ist-Vergleich eines abgeschlossenen Auftrags: Zeiten und Kosten je Arbeitsgang,
// Kosten je Gutstück und eine kurze Bewertung. Oben lässt sich der Auftrag wechseln.
//
// Die Minuten stehen in daten.js (ABGESCHLOSSENE_AUFTRAEGE), gerechnet wird in gemeinsam.js
// (Funktion nachkalkulation). Dieses Skript zeigt die Ergebnisse nur an.

function nachkalkulationSeite() {
  const auswahl = document.getElementById("auftrag");
  const tabelleAg = document.getElementById("ag-tabelle");
  const tabelleZeiten = document.getElementById("zeiten-tabelle");
  const ergebnisKarte = document.getElementById("ergebnis");
  let aktuell = null;   // der gerade angezeigte Auftrag

  // -------------------------------------------------------------------
  // Anzeige eines Auftrags
  // -------------------------------------------------------------------

  // Kopf: Auftragsnummer, Status und Kurzinfo
  function kopfZeigen(auftrag) {
    document.getElementById("titel").innerHTML =
      `Nachkalkulation ${auftrag.nummer} <span class="badge ${auftrag.status}">${auftrag.status}</span>`;
    document.getElementById("untertitel").textContent =
      `${auftrag.artikel} ${auftrag.artikelName} · ${auftrag.menge} Stück bestellt · ${auftrag.gut} Gut, ${auftrag.ausschuss} Ausschuss · abgeschlossen am ${datumText(auftrag.abschluss)}`;
  }

  // Vier Kacheln: Soll-Kosten, Ist-Kosten, Ist-Zeit, Kosten pro Gutstück.
  // Die Farbe der Kachel zeigt die Ampel: gelb = Klasse „in-arbeit“, rot = Klasse „verzug“
  function kachelnZeigen(r) {
    const farbe = { gruen: "", gelb: "in-arbeit", rot: "verzug" };

    document.getElementById("kachel-soll").textContent = euro(r.sollKosten);
    document.getElementById("kachel-soll-zeit").textContent = `${r.sollZeit} min geplant`;

    document.getElementById("kachel-ist").className = `kachel ${farbe[r.ampel]}`;
    document.getElementById("kachel-ist-wert").textContent = euro(r.istKosten);
    document.getElementById("kachel-ist-abw").innerHTML =
      `<span class="ampel ${r.ampel}"></span><span class="${abweichungsKlasse(r.kostenAbweichung)}">`
      + `${mitVorzeichen(r.istKosten - r.sollKosten, 2, " €")} (${mitVorzeichen(r.kostenAbweichung, 1, " %")})</span>`;

    document.getElementById("kachel-zeit-wert").textContent = `${r.istZeit} min`;
    document.getElementById("kachel-zeit-abw").innerHTML =
      `<span class="${abweichungsKlasse(r.zeitAbweichung)}">${mitVorzeichen(r.istZeit - r.sollZeit, 0, " min")} (${mitVorzeichen(r.zeitAbweichung, 1, " %")})</span>`;

    document.getElementById("kachel-stueck").className = `kachel ${farbe[r.stueckAmpel]}`;
    document.getElementById("kachel-stueck-wert").textContent = euro(r.istJeGutstueck);
    document.getElementById("kachel-stueck-abw").innerHTML =
      `Soll ${euro(r.sollJeStueck)} · <span class="${abweichungsKlasse(r.stueckAbweichung)}">${mitVorzeichen(r.stueckAbweichung, 1, " %")}</span>`;
  }

  // Tabelle „Soll-Ist-Vergleich je Arbeitsgang“ mit Summenzeile
  function arbeitsgaengeZeigen(r) {
    tabelleAg.querySelector("tbody").innerHTML = r.zeilen.map((z) => {
      const abwKosten = z.istKosten - z.sollKosten;
      return `
        <tr>
          <td>${z.ag.ag} ${text(z.ag.name)}</td>
          <td>${text(z.ag.platzName)}</td>
          <td class="zahl">${euro(z.ag.satz)}/h</td>
          <td class="zahl">${z.sollZeit} min</td>
          <td class="zahl">${z.istZeit} min</td>
          <td class="zahl ${abweichungsKlasse(z.abweichung)}">${mitVorzeichen(z.abweichung, 1, " %")}</td>
          <td class="zahl">${euro(z.sollKosten)}</td>
          <td class="zahl">${euro(z.istKosten)}</td>
          <td class="zahl ${abweichungsKlasse(abwKosten)}">${mitVorzeichen(abwKosten, 2, " €")}</td>
          <td><span class="ampel ${z.ampel}"></span>${BEWERTUNG[z.ampel]}</td>
        </tr>`;
    }).join("");

    const abwKosten = r.istKosten - r.sollKosten;
    tabelleAg.querySelector("tfoot").innerHTML = `
      <tr>
        <td colspan="3">Summe</td>
        <td class="zahl">${r.sollZeit} min</td>
        <td class="zahl">${r.istZeit} min</td>
        <td class="zahl ${abweichungsKlasse(r.zeitAbweichung)}">${mitVorzeichen(r.zeitAbweichung, 1, " %")}</td>
        <td class="zahl">${euro(r.sollKosten)}</td>
        <td class="zahl">${euro(r.istKosten)}</td>
        <td class="zahl ${abweichungsKlasse(abwKosten)}">${mitVorzeichen(abwKosten, 2, " €")}</td>
        <td><span class="ampel ${r.ampel}"></span>${BEWERTUNG[r.ampel]}</td>
      </tr>`;
  }

  // Tabelle „Rüsten und Bearbeiten getrennt“. Was über Soll liegt, ist rot markiert.
  function zeitenZeigen(r) {
    const markiert = (soll, ist) => (ist > soll ? `<span class="ueber">${ist} min</span>` : `${ist} min`);

    tabelleZeiten.querySelector("tbody").innerHTML = r.zeilen.map((z) => `
      <tr>
        <td>${z.ag.ag} ${text(z.ag.name)}</td>
        <td class="zahl">${z.ag.sollRuesten} / ${markiert(z.ag.sollRuesten, z.ag.istRuesten)}</td>
        <td class="zahl">${z.ag.sollBearbeiten} / ${markiert(z.ag.sollBearbeiten, z.ag.istBearbeiten)}</td>
      </tr>`).join("");
  }

  // Ganzen Auftrag anzeigen
  function zeigen(nummer) {
    aktuell = ABGESCHLOSSENE_AUFTRAEGE.find((auftrag) => auftrag.nummer === nummer);
    const r = nachkalkulation(aktuell);   // alle Zahlen rechnet gemeinsam.js

    auswahl.value = nummer;
    kopfZeigen(aktuell);
    kachelnZeigen(r);
    arbeitsgaengeZeigen(r);
    zeitenZeigen(r);

    // Karte „Ergebnis“: fester Text je Auftrag. Links auf Seiten, die die Rolle nicht sehen darf, entfernt prototyp.js.
    ergebnisKarte.innerHTML = "<h2>Ergebnis</h2>" + aktuell.ergebnis;
    fremdeLinksEntfernen(ergebnisKarte);

    // Auftrag in die Adresse schreiben, z. B. nachkalkulation.html?auftrag=FA-0999 (geht bei file:// nicht)
    try {
      history.replaceState(null, "", "?auftrag=" + encodeURIComponent(nummer));
    } catch (fehler) {
      // Seite lokal geöffnet: Die Anzeige funktioniert trotzdem
    }
  }

  // -------------------------------------------------------------------
  // Auswahl und Knöpfe
  // -------------------------------------------------------------------

  // Auswahlliste der Aufträge, neuester oben
  auswahl.innerHTML = ABGESCHLOSSENE_AUFTRAEGE.slice().reverse().map((auftrag) =>
    `<option value="${auftrag.nummer}">${auftrag.nummer} · ${auftrag.artikel} (${auftrag.status})</option>`).join("");

  // Anderer Auftrag gewählt: sofort anzeigen
  auswahl.addEventListener("change", () => zeigen(auswahl.value));
  document.getElementById("auftrag-form").addEventListener("submit", (ereignis) => {
    ereignis.preventDefault();   // Seite nicht neu laden
    zeigen(auswahl.value);
  });

  // Knopf „Nachkalkulation abschließen“: im Prototyp nur eine Meldung
  const abschliessen = document.getElementById("btn-abschliessen");
  if (abschliessen) {   // nur Controlling und Admin haben den Knopf (data-recht)
    abschliessen.addEventListener("click", () => {
      if (aktuell.status === "nachkalkuliert") {
        alert(`Die Nachkalkulation ${aktuell.nummer} ist bereits abgeschlossen.`);
      } else {
        alert(`Prototyp: Die Nachkalkulation ${aktuell.nummer} würde jetzt abgeschlossen.`);
      }
    });
  }

  // Knopf „Als CSV exportieren“: Tabelle je Arbeitsgang als Datei für Excel
  document.getElementById("btn-export").addEventListener("click", () => {
    const r = nachkalkulation(aktuell);
    const zeilen = [["AG", "Arbeitsgang", "Arbeitsplatz", "Satz €/h", "Soll-Zeit min", "Ist-Zeit min", "Abw. Zeit %", "Soll-Kosten €", "Ist-Kosten €", "Bewertung"]];
    r.zeilen.forEach((z) => {
      zeilen.push([z.ag.ag, z.ag.name, z.ag.platzName, zahl(z.ag.satz, 2), z.sollZeit, z.istZeit, zahl(z.abweichung, 1),
        zahl(z.sollKosten, 2), zahl(z.istKosten, 2), BEWERTUNG[z.ampel]]);
    });
    zeilen.push(["Summe", "", "", "", r.sollZeit, r.istZeit, zahl(r.zeitAbweichung, 1), zahl(r.sollKosten, 2), zahl(r.istKosten, 2), BEWERTUNG[r.ampel]]);
    csvHerunterladen(`Nachkalkulation_${aktuell.nummer}.csv`, zeilen);
  });

  // Start: Auftrag aus der Adresse (?auftrag=…), sonst FA-1001
  const ausAdresse = new URLSearchParams(window.location.search).get("auftrag");
  const vorhanden = ABGESCHLOSSENE_AUFTRAEGE.some((auftrag) => auftrag.nummer === ausAdresse);
  zeigen(vorhanden ? ausAdresse : "FA-1001");
}

// Start, nur wenn die angemeldete Rolle die Seite sehen darf (siehe prototyp.js)
if (seiteFreigegeben()) {
  nachkalkulationSeite();
}
