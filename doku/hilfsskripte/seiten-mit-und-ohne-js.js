// Lädt jede Seite des Prototyps einmal mit und einmal ohne JavaScript und zählt,
// was zu sehen ist: Tabellenzeilen und Textzeichen im Inhaltsbereich.
// So sieht man, welche Seiten ihr Skript brauchen. Ergebnis: doku/prototyp-html-und-skripte.md
//
// Voraussetzung: Node.js und Playwright (npm install playwright, dann npx playwright install chromium)
// Aufruf im Hauptordner des Repositorys:  node doku/hilfsskripte/seiten-mit-und-ohne-js.js prototyp

const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");

const ordner = path.resolve(process.argv[2] || "prototyp");
const seiten = fs.readdirSync(ordner).filter((datei) => datei.endsWith(".html")).sort();

// Zählt sichtbare Tabellenzeilen und Textzeichen im Inhaltsbereich der Seite
function zaehlen() {
  const inhalt = document.querySelector("main") || document.body;
  const zeilen = [...inhalt.querySelectorAll("tbody tr")].filter((zeile) => zeile.offsetParent !== null).length;
  const zeichen = inhalt.innerText.replace(/\s+/g, " ").trim().length;
  return { zeilen, zeichen };
}

(async () => {
  const browser = await chromium.launch();
  console.log("| Seite | eigenes Skript | Tabellenzeilen mit / ohne JS | Text mit / ohne JS (Zeichen) |");
  console.log("|---|---|---|---|");
  for (const seite of seiten) {
    const werte = {};
    for (const mitJs of [true, false]) {
      const kontext = await browser.newContext({ javaScriptEnabled: mitJs, viewport: { width: 1400, height: 1000 } });
      const tab = await kontext.newPage();
      await tab.goto("file://" + path.join(ordner, seite));
      await tab.waitForTimeout(300);
      werte[mitJs ? "mit" : "ohne"] = await tab.evaluate(zaehlen);
      await kontext.close();
    }
    const skript = fs.existsSync(path.join(ordner, seite.replace(".html", ".js"))) ? "ja" : "nein";
    console.log(`| \`${seite}\` | ${skript} | ${werte.mit.zeilen} / ${werte.ohne.zeilen} | ${werte.mit.zeichen} / ${werte.ohne.zeichen} |`);
  }
  await browser.close();
})();
