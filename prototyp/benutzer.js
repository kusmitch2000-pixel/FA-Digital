// =====================================================================
// benutzer.js – Seite „Benutzer“ (benutzer.html), nur für den Admin
// =====================================================================
// Benutzer anlegen, bearbeiten, aktivieren und deaktivieren.
// Die Beispielbenutzer stehen in daten.js (BEISPIEL_BENUTZER), Änderungen speichert der Browser.
// Die Anmeldung auf index.html nutzt weiter die feste Liste BENUTZER in prototyp.js.

const SPEICHER_BENUTZER = "fa-digital-benutzerliste-v2";
const ICH = 1000;   // Personalnummer von Sven Petersen (Admin): darf sich nicht selbst deaktivieren

function benutzerSeite() {
  // Elemente der Seite
  const tabelle = document.getElementById("benutzer-tbody");
  const formular = document.getElementById("benutzer-form");
  const titel = document.getElementById("form-titel");
  const meldung = document.getElementById("form-meldung");
  const speichernKnopf = document.getElementById("btn-speichern");
  const abbrechenKnopf = document.getElementById("btn-abbrechen");
  const passwortLabel = document.getElementById("passwort-label");

  // Zustand der Seite
  let benutzer = lesen(SPEICHER_BENUTZER, null) || kopie(BEISPIEL_BENUTZER);
  let bearbeitet = null;   // Personalnummer des Benutzers im Formular, null = neuer Benutzer

  // -------------------------------------------------------------------
  // Hilfsfunktionen
  // -------------------------------------------------------------------

  function speichern() {
    benutzer.sort((a, b) => a.persnr - b.persnr);   // immer nach Personalnummer sortiert
    schreiben(SPEICHER_BENUTZER, benutzer);
  }

  function finden(persnr) {
    return benutzer.find((b) => b.persnr === persnr);
  }

  // Meldung unter dem Formular, rot bei Fehlern
  function meldungSetzen(satz, istFehler) {
    meldung.textContent = satz;
    meldung.style.color = istFehler ? "#b42318" : "";
  }

  // -------------------------------------------------------------------
  // Tabelle aller Benutzer
  // -------------------------------------------------------------------

  function tabelleZeigen() {
    tabelle.innerHTML = benutzer.map((b) => {
      const ichSelbst = b.persnr === ICH;
      const hervorgehoben = b.persnr === bearbeitet ? ' class="hervorgehoben"' : "";
      const sperre = ichSelbst ? ' disabled title="Du kannst dich nicht selbst deaktivieren"' : "";
      return `
        <tr${hervorgehoben}>
          <td>${text(b.vorname)} ${text(b.nachname)}</td>
          <td class="zahl">${b.persnr}</td>
          <td>${text(b.email)}</td>
          <td>${ROLLEN[b.rolle]}</td>
          <td><span class="badge ${b.status}">${b.status}</span></td>
          <td class="knopfleiste">
            <button type="button" class="btn btn-klein btn-sekundaer" data-bearbeiten="${b.persnr}">Bearbeiten</button>
            <button type="button" class="btn btn-klein btn-sekundaer" data-status="${b.persnr}"${sperre}>${b.status === "aktiv" ? "Deaktivieren" : "Aktivieren"}</button>
          </td>
        </tr>`;
    }).join("");
  }

  // -------------------------------------------------------------------
  // Formular: neuer Benutzer (null) oder vorhandener (Personalnummer)
  // -------------------------------------------------------------------

  function formularFuellen(persnr) {
    bearbeitet = persnr;
    formular.reset();

    if (persnr === null) {
      // Neuer Benutzer: Startpasswort ist Pflicht
      titel.textContent = "Neuen Benutzer anlegen";
      speichernKnopf.textContent = "Benutzer anlegen";
      passwortLabel.textContent = "Startpasswort";
      formular.passwort.required = true;
      formular.status.disabled = false;
      abbrechenKnopf.hidden = true;
    } else {
      // Vorhandener Benutzer: Werte ins Formular, Passwort nur bei Änderung
      const b = finden(persnr);
      formular.vorname.value = b.vorname;
      formular.nachname.value = b.nachname;
      formular.persnr.value = b.persnr;
      formular.rolle.value = b.rolle;
      formular.email.value = b.email;
      formular.status.value = b.status;
      formular.status.disabled = persnr === ICH;   // sich selbst nicht deaktivieren
      formular.passwort.required = false;
      passwortLabel.textContent = "Neues Passwort (leer lassen = unverändert)";
      titel.textContent = `Benutzer bearbeiten: ${b.vorname} ${b.nachname}`;
      speichernKnopf.textContent = "Änderungen speichern";
      abbrechenKnopf.hidden = false;
    }

    tabelleZeigen();
  }

  // -------------------------------------------------------------------
  // Klicks und Formular
  // -------------------------------------------------------------------

  // In der Tabelle: „Bearbeiten“ und „Aktivieren/Deaktivieren“
  tabelle.addEventListener("click", (ereignis) => {
    const bearbeitenKnopf = ereignis.target.closest("[data-bearbeiten]");
    if (bearbeitenKnopf) {
      meldungSetzen("");
      formularFuellen(Number(bearbeitenKnopf.dataset.bearbeiten));
      formular.scrollIntoView({ behavior: "smooth" });
      return;
    }

    const statusKnopf = ereignis.target.closest("[data-status]");
    if (statusKnopf && !statusKnopf.disabled) {
      const b = finden(Number(statusKnopf.dataset.status));
      b.status = b.status === "aktiv" ? "inaktiv" : "aktiv";
      speichern();
      if (bearbeitet === b.persnr) {
        formular.status.value = b.status;
      }
      tabelleZeigen();
      meldungSetzen(`${b.vorname} ${b.nachname} ist jetzt ${b.status}.`);
    }
  });

  // Formular absenden: prüfen und speichern
  formular.addEventListener("submit", (ereignis) => {
    ereignis.preventDefault();   // Seite nicht neu laden
    const persnr = Number(formular.persnr.value);
    const daten = {
      vorname: formular.vorname.value.trim(),
      nachname: formular.nachname.value.trim(),
      persnr: persnr,
      email: formular.email.value.trim(),
      rolle: formular.rolle.value,
      status: formular.status.disabled ? "aktiv" : formular.status.value,
    };

    // Prüfen: Name ausgefüllt, Personalnummer nur einmal
    if (!daten.vorname || !daten.nachname) {
      meldungSetzen("Bitte Vor- und Nachname eingeben.", true);
      return;
    }
    const vorhanden = finden(persnr);
    if (vorhanden && persnr !== bearbeitet) {
      meldungSetzen(`Die Personalnummer ${persnr} ist schon vergeben.`, true);
      return;
    }

    // Neuer Benutzer anhängen, sonst den bearbeiteten ersetzen.
    // Das Passwort speichert der Prototyp bewusst nirgends.
    let satz;
    if (bearbeitet === null) {
      benutzer.push(daten);
      satz = `${daten.vorname} ${daten.nachname} wurde angelegt.`;
    } else {
      benutzer = benutzer.map((b) => (b.persnr === bearbeitet ? daten : b));
      satz = `Änderungen an ${daten.vorname} ${daten.nachname} gespeichert.`;
    }
    speichern();
    formularFuellen(null);
    meldungSetzen(satz);
  });

  // Knopf „Abbrechen“: zurück zu „Neuen Benutzer anlegen“
  abbrechenKnopf.addEventListener("click", () => {
    formularFuellen(null);
    meldungSetzen("");
  });

  // Knopf „Beispieldaten zurücksetzen“
  document.getElementById("btn-reset").addEventListener("click", () => {
    if (!confirm("Alle Änderungen verwerfen und die Beispieldaten wiederherstellen?")) {
      return;
    }
    schreiben(SPEICHER_BENUTZER, null);
    benutzer = kopie(BEISPIEL_BENUTZER);
    formularFuellen(null);
    meldungSetzen("Beispieldaten wiederhergestellt.");
  });

  // Start: leeres Formular, Tabelle aller Benutzer
  formularFuellen(null);
}

// Start, nur wenn die angemeldete Rolle die Seite sehen darf (siehe prototyp.js)
if (seiteFreigegeben()) {
  benutzerSeite();
}
