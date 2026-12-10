"""Browserprüfung mit frischem Chrome-Profil. Aufruf: python browser_check.py PROTOTYP [--app URL]."""

import argparse
import base64
import traceback
import contextlib
import functools
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
import os
from pathlib import Path
import shutil
import subprocess
import tempfile
import threading
import time
from urllib.request import urlopen
from urllib.parse import urlparse
import websocket


def wait(check):
    end = time.monotonic() + 8
    while time.monotonic() < end:
        if check():
            return
        time.sleep(0.1)
    raise AssertionError("Zeitlimit: erwarteter Zustand fehlt")


class Browser:
    def __init__(self, socket):
        self.socket = socket
        self.sequence = 0

    def send(self, method, params):
        self.sequence += 1
        self.socket.send(
            json.dumps(dict(id=self.sequence, method=method, params=params))
        )
        while True:
            message = json.loads(self.socket.recv())
            if message.get("id") == self.sequence:
                if "error" in message:
                    raise RuntimeError(message["error"]["message"])
                return message["result"]

    def js(self, code):
        result = self.send(
            "Runtime.evaluate", dict(expression=code, returnByValue=True)
        )
        if "exceptionDetails" in result:
            raise RuntimeError(
                result["exceptionDetails"]
                .get("exception", {})
                .get("description", "JavaScript error")
                .splitlines()[0]
            )
        return result["result"].get("value")

    def visit(self, url):
        self.send("Page.navigate", dict(url=url))
        wait(
            lambda: self.js("location.pathname") == urlparse(url).path
            and self.js("document.readyState === 'complete'")
        )


class QuietFiles(SimpleHTTPRequestHandler):
    def log_message(self, fmt, *args):
        pass


def examine(b, url, app, prototype_files):
    results = {}

    def check(name, run):
        try:
            assert run(), "unerwartetes Ergebnis"
        except Exception as exc:
            results[name] = "Failed"
            print(
                "FAIL",
                name,
                str(exc),
                traceback.extract_tb(exc.__traceback__)[-1].lineno,
                flush=True,
            )
        else:
            results[name] = "Passed"
            print("PASS", name, flush=True)

    def visit(page):
        b.visit(url + "/" + page)

    def test(page, expression):
        visit(page)
        return b.js(expression)

    def flow():
        visit("auftrag-anlegen.html")
        assert b.js("document.querySelectorAll('#vorschau-zeilen tr').length > 0")
        b.js(
            "document.querySelector('#menge').value=4;document.querySelector('#auftrag-formular').requestSubmit()"
        )
        wait(
            lambda: b.js(
                "location.pathname.endsWith('/auftraege.html') && !!document.querySelector('#auftrags-liste')"
            )
        )
        wait(
            lambda: b.js(
                "document.querySelector('#auftrags-liste')?.innerText.includes('FA-1007')"
            )
        )
        visit("auftrag-detail.html?nr=FA-1007")
        b.js(
            "document.querySelector('[data-aktion=bearbeiten]').click();document.querySelector('#a-menge').value=7;document.querySelector('#auftrag-aendern').requestSubmit()"
        )
        assert b.js("lesen(SPEICHER_AUFTRAEGE,[])[0].menge === 7")
        b.js(
            "document.querySelector('[data-aktion=freigeben]').click();document.querySelector('[data-aktion=zuordnen]').click()"
        )
        assert b.js(
            "lesen(SPEICHER_AUFTRAEGE,[])[0].status === 'freigegeben' && !!document.querySelector('[data-entziehen]')"
        )
        b.js("document.querySelector('[data-entziehen]').click()")
        return b.js("!document.querySelector('[data-entziehen]')")

    check("P-ORDER", flow)
    check(
        "P-SEARCH",
        lambda: test(
            "auftraege.html?suche=FA-1007",
            "document.querySelectorAll('#auftrags-liste tr:not([hidden])').length===1 && document.querySelector('#auftrags-liste').innerText.includes('FA-1007')",
        ),
    )
    check(
        "P-COST",
        lambda: test(
            "nachkalkulation.html?auftrag=FA-1001",
            "document.querySelector('#kachel-ist-wert').textContent.includes('799,67') && document.querySelector('#kachel-soll').textContent.includes('755,00')",
        ),
    )
    check(
        "P-STAT",
        lambda: test(
            "auswertung.html?artikel=F-310",
            "document.querySelector('#artikel').value==='F-310' && !document.querySelector('#unterbrechung-hinweis').hidden",
        ),
    )
    check(
        "P-CALC",
        lambda: test(
            "auftrag-anlegen.html",
            "abweichungProzent(0,30)===0 && ampel(100,105)==='gruen' && ampel(100,110)==='gelb' && ampel(100,111)==='rot' && vorkalkulation(alleArtikel()[0],2).zeit===sollZeitVon(alleArtikel()[0].plan,2)",
        ),
    )

    def workplace():
        visit("arbeitsplaetze.html")
        b.js(
            "document.querySelector('#nummer').value='AP-QA'; document.querySelector('#bezeichnung').value='QA Prüfung'; document.querySelector('#stundensatz').value=21.5; document.querySelector('#platz-formular').requestSubmit()"
        )
        visit("arbeitsplaetze.html")
        return b.js(
            "ARBEITSPLAETZE.some(p=>p.nummer==='AP-QA' && p.stundensatz===21.5) && document.querySelector('#platz-liste').innerText.includes('QA Prüfung')"
        )

    check("P-WORKPLACE", workplace)

    def article():
        visit("artikel.html")
        b.js(
            "document.querySelector('#neuer-artikel').click();document.querySelector('#nummer').value='QA-P';document.querySelector('#bezeichnung').value='Prüfteil';document.querySelector('#rohteil').value='Blech';document.querySelector('[data-station]').click();document.querySelector('#artikel-formular').requestSubmit()"
        )
        assert b.js("alleArtikel().some(a=>a.nummer==='QA-P' && a.plan.length===1)")
        b.js(
            "let k=[...document.querySelectorAll('#artikel-liste tr')].find(r=>r.innerText.includes('QA-P')).querySelector('[data-artikel-loeschen]'); k.click();k.click()"
        )
        return b.js("!alleArtikel().some(a=>a.nummer==='QA-P')")

    check("P-ARTICLE", article)

    def certificate():
        visit("zertifikate.html")
        b.js(
            "document.querySelector('#neues-zertifikat').click();document.querySelector('#kuerzel').value='QA';document.querySelector('#bezeichnung').value='Prüfprotokoll';document.querySelector('#zertifikat-artikel input').click();document.querySelector('#zertifikat-formular').requestSubmit()"
        )
        assert b.js(
            "alleZertifikate().some(z=>z.kuerzel==='QA' && z.artikel.length===1)"
        )
        b.js(
            "let k=[...document.querySelectorAll('#zertifikat-liste tr')].find(r=>r.innerText.includes('Prüfprotokoll') && r.innerText.includes('QA')).querySelector('[data-zertifikat-loeschen]');k.click();k.click()"
        )
        return b.js("!alleZertifikate().some(z=>z.kuerzel==='QA')")

    check("P-CERT", certificate)

    def users():
        visit("benutzer.html")
        b.js(
            "let f=document.querySelector('#benutzer-form');f.vorname.value='Prüf';f.nachname.value='Konto';f.persnr.value='9998';f.email.value='qa@example.invalid';f.passwort.value='qa-only-temp';f.requestSubmit()"
        )
        assert b.js("!!document.querySelector('[data-status=\"9998\"]')")
        b.js("document.querySelector('[data-status=\"9998\"]').click()")
        return b.js(
            "document.querySelector('[data-status=\"9998\"]').textContent==='Aktivieren' && !localStorage.getItem(SPEICHER_BENUTZER).includes('qa-only-temp')"
        )

    check("P-USERS", users)

    def worker():
        visit("werker.html")
        b.js("document.querySelector('button[value=fertig]').click()")
        wait(
            lambda: b.js(
                "location.pathname.endsWith('/messung.html') && !!document.querySelector('[name=istwert_1]')"
            )
        )
        b.js(
            "document.querySelector('[name=istwert_1]').value='200,04';document.querySelector('[value=abschliessen]').click()"
        )
        wait(lambda: b.js("location.pathname.endsWith('/werker.html')"))
        return True

    check("P-WORKER", worker)

    def exports():
        visit("nachkalkulation.html?auftrag=FA-1001")
        return b.js(
            "let filename; HTMLAnchorElement.prototype.click=function(){filename=this.download}; let message; window.alert=m=>message=m;document.querySelector('#btn-export').click();document.querySelector('#btn-abschliessen').click();/csv$/.test(filename) && message.includes('FA-1001')"
        )

    check("P-EXPORT", exports)

    def pages():
        for page in sorted(args_page.name for args_page in prototype_files):
            visit(page)
            assert b.js(
                "!!document.querySelector('h1') && !!document.querySelector('link[rel=stylesheet]').sheet && !document.body.innerText.includes('Kein Zugriff')"
            ), page
        return True

    check("P-PAGES", pages)

    def maintenance():
        visit("arbeitsplaetze.html")
        assert b.js("!!document.querySelector('[data-platz-loeschen][disabled]')")
        b.js(
            "let k=[...document.querySelectorAll('#platz-liste tr')].find(r=>r.innerText.includes('QA Prüfung')).querySelector('[data-platz-loeschen]');k.click();k.click()"
        )
        assert b.js("!ARBEITSPLAETZE.some(p=>p.nummer==='AP-QA')")
        b.js("document.querySelector('#plaetze-zuruecksetzen').click()")
        visit("benutzer.html")
        b.js("window.confirm=()=>true;document.querySelector('#btn-reset').click()")
        assert b.js("!document.querySelector('[data-status='+CSS.escape('9998')+']')")
        visit("auftraege.html")
        b.js(
            "let k=document.querySelector('[data-auftrag-loeschen='+CSS.escape('FA-1007')+']');k.click();k.click()"
        )
        assert b.js("!lesen(SPEICHER_AUFTRAEGE,[]).some(a=>a.nummer==='FA-1007')")
        return True

    check("P-MAINT", maintenance)

    def article_features():
        visit("artikel.html")
        b.js(
            "document.querySelector('#artikel-liste [data-bearbeiten]').click();document.querySelector('[data-merkmale-oeffnen]').click();document.querySelector('#mm-art').value='sichtpruefung';document.querySelector('#mm-art').dispatchEvent(new Event('change'));document.querySelector('#mm-bezeichnung').value='QA Prüfung';document.querySelector('[data-merkmal-hinzufuegen]').click();document.querySelector('#artikel-formular').requestSubmit()"
        )
        assert b.js(
            "alleArtikel().some(a=>a.plan.some(s=>s.pruefmerkmale?.some(m=>m.bezeichnung==='QA Prüfung')))"
        )
        b.js("document.querySelector('#beispiel-laden').click()")
        return b.js(
            "!alleArtikel().some(a=>a.plan.some(s=>s.pruefmerkmale?.some(m=>m.bezeichnung==='QA Prüfung')))"
        )

    check("P-FEATURES", article_features)

    def handler_errors():
        visit("index.html")
        b.js(
            "document.querySelector('#email').value='qa@example.invalid';document.querySelector('#anmeldung').requestSubmit()"
        )
        assert b.js("!document.querySelector('#anmeldung-fehler').hidden")
        visit("auftrag-detail.html?nr=FA-QA-MISSING")
        return b.js(
            "!document.querySelector('[data-aktion=freigeben]') && !!document.querySelector('main a')"
        )

    check("P-MISSING", handler_errors)

    def compatibility():
        visit("auftrag-anlegen.html")
        assert b.js(
            """localStorage.setItem('qa-broken', '{');
            const fallback = lesen('qa-broken', 'Ersatz');
            localStorage.removeItem('qa-broken');
            fallback === 'Ersatz'"""
        )
        b.js(
            """const ref=alleArtikel().find(a => a.plan.length>0);
            schreiben(SPEICHER_AUFTRAEGE,[{nummer:'QA-ALT', artikelnummer:ref.nummer,
            artikel:ref.bezeichnung, menge:2, status:'angelegt', zertifikate:[],
            liefertermin:'2027-01-01', zuordnungen:{}}]);"""
        )
        visit("auftrag-detail.html?nr=QA-ALT")
        return b.js(
            "document.querySelector('h1').innerText.includes('QA-ALT') && document.querySelectorAll('main tbody tr').length>0 && document.querySelector('main').innerText.includes('Arbeitsgänge')"
        )

    check("P-LEGACY", compatibility)

    def report_csv():
        visit("auswertung.html?artikel=F-310")
        return b.js(
            """let exportName, exportRows;
            csvHerunterladen=(name,rows)=>{exportName=name;exportRows=rows};
            document.querySelector('#export-form').requestSubmit();
            exportName==='Auswertung_F-310.csv' && exportRows[0][0]==='Auftrag' &&
            exportRows.length>1 && exportRows.slice(1).every(row=>row[1].includes('F-310'))"""
        )

    check("P-REPORT-CSV", report_csv)

    def roles():
        visit("index.html")
        b.js("document.querySelector('[data-email*=drehen]').click()")
        wait(lambda: b.js("location.pathname.endsWith('/werker.html')"))
        visit("benutzer.html")
        return b.js(
            "document.body.innerText.includes('Kein Zugriff') && !document.querySelector('#benutzer-form')"
        )

    check("P-ROLE", roles)
    if app:

        def invalid_login():
            b.visit(app + "/login")
            b.js("""document.querySelector('[name=email]').value='qa@example.invalid';
                document.querySelector('[type=password]').value='invalid-qa';
                document.forms[0].requestSubmit()""")
            wait(lambda: b.js("document.querySelector('#email-error')?.textContent.length > 0"))
            return b.js("document.querySelector('#email').getAttribute('aria-describedby') === 'email-error'")

        check("L-A11Y", invalid_login)
        def login():
            b.visit(app + "/login")
            b.js(
                "document.querySelector('[name=email]').value='anna.becker@fa-digital.de';document.querySelector('[type=password]').value='fa-digital';document.forms[0].requestSubmit()"
            )
            wait(
                lambda: b.js("!!document.querySelector('#suche') && !!window.Livewire")
            )
            return b.js(
                "location.pathname==='/auftraege' && document.querySelector('nav').innerText.includes('Aufträge')"
            )

        def search():
            b.js(
                "let el=document.querySelector('#suche');el.value='FA-1002';el.dispatchEvent(new Event('input',{bubbles:true}))"
            )
            wait(
                lambda: b.js(
                    "document.querySelectorAll('tbody tr').length===1 && document.querySelector('tbody').innerText.includes('FA-1002')"
                )
            )
            b.js("document.querySelector('tbody a').click()")
            wait(
                lambda: b.js(
                    "location.pathname.includes('/auftraege/FA-1002') && !!document.querySelector('h1')"
                )
            )
            return b.js(
                "document.querySelector('main').innerText.includes('Arbeitsgänge')"
            )

        check("L-LOGIN", login)
        check("L-LIVEWIRE", search)

        def new_order():
            b.visit(app + "/auftraege/neu")
            b.js(
                "let n=document.querySelector('#menge');n.value='3';n.dispatchEvent(new Event('input',{bubbles:true}));n.blur();"
            )
            wait(
                lambda: b.js(
                    "!!document.querySelector('tfoot') && document.querySelectorAll('tbody tr').length>0"
                )
            )
            b.js("document.querySelector('main form').requestSubmit()")
            wait(
                lambda: b.js(
                    "location.pathname.includes('/auftraege/FA-') && !!document.querySelector('main h1')"
                )
            )
            assert b.js("document.querySelector('main').innerText.includes('angelegt')")
            b.js(
                "[...document.querySelectorAll('button')].find(btn=>btn.textContent.trim()==='Freigeben').click()"
            )
            wait(
                lambda: b.js(
                    "document.querySelector('main').innerText.includes('freigegeben') && ![...document.querySelectorAll('button')].some(btn=>btn.textContent.trim()==='Freigeben')"
                )
            )
            return True

        check("L-ORDER", new_order)

        def submit_fields(values):
            wait(lambda: b.js("!!window.Livewire && !!document.querySelector('main form')"))
            b.js("for (const [id,value] of Object.entries(" + json.dumps(values) + """)) {
                const input=document.getElementById(id); input.value=value;
                input.dispatchEvent(new Event('input',{bubbles:true}));
                input.dispatchEvent(new Event('change',{bubbles:true}));
            } document.getElementById(""" + json.dumps(next(iter(values))) + ").form.requestSubmit()")

        def workplace():
            b.visit(app + "/arbeitsplaetze")
            submit_fields({"nummer": "QA-E2E", "bezeichnung": "Prüfplatz Browser", "kostenstelle": "QA", "stundensatz": "43.25"})
            wait(lambda: b.js("document.querySelector('tbody').innerText.includes('QA-E2E')"))
            b.visit(app + "/arbeitsplaetze")
            return b.js("document.querySelector('tbody').innerText.includes('Prüfplatz Browser')")

        def certificate_template():
            b.visit(app + "/zertifikatsvorlagen")
            submit_fields({"kuerzel": "QA-E2E", "bezeichnung": "Browser-Prüfblatt", "beschreibung": "Lokale Testvorlage"})
            wait(lambda: b.js("document.querySelector('tbody').innerText.includes('Browser-Prüfblatt')"))
            b.visit(app + "/zertifikatsvorlagen")
            return b.js("document.querySelector('tbody').innerText.includes('QA-E2E')")

        check("L-WORKPLACE", workplace)
        check("L-CERT-TEMPLATE", certificate_template)

        def logout():
            b.js("document.querySelector('header form button').click()")
            wait(lambda: b.js("location.pathname==='/login'"))
            return b.js("!!document.querySelector('[type=password]')")

        check("L-LOGOUT", logout)

        def simultaneous():
            worker = app.replace("127.0.0.1", "localhost")
            master = worker.replace("localhost", "127.0.0.1")

            def signin(host, email):
                b.visit(host + "/login")
                b.js(
                    "document.querySelector('[name=email]').value="
                    + json.dumps(email)
                    + ";document.querySelector('[type=password]').value='fa-digital';document.forms[0].requestSubmit()"
                )
                wait(lambda: b.js("!!document.querySelector('header form button')"))

            signin(worker, "drehen@fa-digital.de")
            signin(master, "lena.hoffmann@fa-digital.de")
            for action, label in [("ruesten", "Rüsten"), ("bearbeiten", "Bearbeiten")]:
                b.visit(worker + "/werker/aktiv")
                target = json.dumps("wechseln('" + action + "')")
                b.js(
                    "[...document.querySelectorAll('button')].find(x=>x.getAttribute('wire:click')==="
                    + target
                    + ").click()"
                )
                wait(
                    lambda: b.js(
                        "[...document.querySelectorAll('button.btn-primaer')].some(x=>x.getAttribute('wire:click')==="
                        + target
                        + ")"
                    )
                )
                b.visit(master + "/halle")
                assert b.js(
                    "[...document.querySelectorAll('article.platz')].find(p=>p.innerText.includes('AP-40')).innerText.includes('belegt · "
                    + label
                    + "')"
                )
            return True

        check("L-SESSIONS", simultaneous)

        def print_certificate():
            master = app.replace("localhost", "127.0.0.1")
            b.visit(master + "/zertifikate")
            link = b.js("document.querySelector('a[href*=\"/zertifikate/\"]').href")
            b.visit(link)
            assert b.js(
                "document.querySelector('h1').textContent.includes('Werkszeugnis')"
            )
            pdf = b.send("Page.printToPDF", dict(printBackground=True))
            return base64.b64decode(pdf["data"]).startswith(b"%PDF-")

        check("L-PRINT", print_certificate)

        def post_calculation():
            master = app.replace("localhost", "127.0.0.1")
            b.visit(master + "/nachkalkulation?auftrag=FA-1001")
            assert b.js(
                "document.querySelector('h1').innerText.includes('FA-1001') && document.querySelector('main').innerText.includes('799,67')"
            )
            b.js(
                """const select=document.querySelector('#auftrag');
                 select.value=[...select.options].find(o=>o.value!=='FA-1001').value;
                 select.dispatchEvent(new Event('change',{bubbles:true}));"""
            )
            wait(
                lambda: b.js(
                    "document.querySelector('h1').innerText.includes(document.querySelector('#auftrag').value) && document.querySelector('#auftrag').value!=='FA-1001'"
                )
            )
            return True

        check("L-COST-SELECT", post_calculation)
    return all(v == "Passed" for v in results.values())


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("prototype", type=Path)
    parser.add_argument("--app")
    args = parser.parse_args()
    if not (args.prototype / "auftrag-anlegen.html").is_file():
        parser.error("Ordner mit den FA-Digital-Prototypseiten angeben.")
    if args.app and (
        urlparse(args.app).hostname not in {"localhost", "127.0.0.1"}
        or urlparse(args.app).port not in {18331, 18332}
    ):
        parser.error("Eine isolierte lokale Testinstallation angeben.")
    chrome = (
        os.environ.get("CHROME_BIN")
        or shutil.which("chromium")
        or shutil.which("google-chrome")
        or "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
    )
    with tempfile.TemporaryDirectory() as profile, ThreadingHTTPServer(
        ("127.0.0.1", 0), functools.partial(QuietFiles, directory=str(args.prototype))
    ) as server:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        proc = subprocess.Popen(
            [
                chrome,
                "--headless",
                "--disable-gpu",
                "--no-first-run",
                "--disable-background-networking",
                "--remote-debugging-address=127.0.0.1",
                "--remote-debugging-port=0",
                "--user-data-dir=" + profile,
                "about:blank",
            ],
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
        try:
            port_file = Path(profile) / "DevToolsActivePort"
            wait(port_file.exists)
            port = port_file.read_text().splitlines()[0]
            with urlopen(
                "http://127.0.0.1:" + port + "/json/list", timeout=5
            ) as response:
                target = next(t for t in json.load(response) if t["type"] == "page")
            with contextlib.closing(
                websocket.create_connection(
                    target["webSocketDebuggerUrl"], suppress_origin=True, timeout=10
                )
            ) as ws:
                ok = examine(
                    Browser(ws),
                    "http://127.0.0.1:" + str(server.server_port),
                    args.app,
                    list(args.prototype.glob("*.html")),
                )
        finally:
            proc.terminate()
            proc.wait(timeout=10)
            server.shutdown()
    return 0 if ok else 1


if __name__ == "__main__":
    raise SystemExit(main())
