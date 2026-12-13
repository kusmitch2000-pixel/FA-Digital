<?php

namespace App\Livewire;

use App\Actions\Fertigung\ArbeitsgangAendern;
use App\Actions\Fertigung\SollzeitUebernehmen;
use App\Livewire\Concerns\BrauchtRecht;
use App\Models\ArbeitsplanAenderung;
use App\Models\ArbeitsplanPosition;
use App\Models\Arbeitsplatz;
use App\Models\Artikel;
use App\Models\Pruefmerkmal;
use App\Models\Zertifikatsart;
use Illuminate\Contracts\View\View;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Livewire\Attributes\Url;
use Livewire\Component;

/**
 * Seite „Artikel & Arbeitspläne“ (Anwendungsfälle 1 und 2), nur für die Arbeitsvorbereitung und den Admin.
 * Die Anzeige steht in resources/views/livewire/arbeitsplaene.blade.php.
 *
 * Was man hier tun kann:
 * 1. Artikel auswählen und neue Artikel anlegen
 * 2. Arbeitsgänge zum Arbeitsplan hinzufügen oder entfernen
 * 3. Soll-Zeiten ändern: von Hand mit Begründung oder durch Übernahme eines Vorschlags
 * 4. Prüfmerkmale je Arbeitsgang pflegen (daraus entsteht die Checkliste des Werkers)
 *
 * So funktioniert Livewire: Jede öffentliche Eigenschaft ($artikel, $menge …) ist mit einem Feld der Seite
 * verbunden (wire:model). Jede öffentliche Methode kann ein Knopf aufrufen (wire:click). Nach jedem Klick
 * ruft Livewire render() auf und schickt die geänderte Seite an den Browser.
 */
class Arbeitsplaene extends Component
{
    // Recht aus config/fa.php. BrauchtRecht prüft es bei jedem Klick.
    use BrauchtRecht;

    protected string $recht = 'arbeitsplaene';

    /** Gewählter Artikel. #[Url] schreibt ihn in die Adresse, z. B. /artikel?artikel=V-410 */
    #[Url]
    public string $artikel = '';

    /** Rückmeldung nach dem Speichern, z. B. welche Soll-Zeit sich geändert hat */
    public string $meldung = '';

    // ----- Formular „Neuer Artikel“ -----

    public string $artikelnummer = '';

    public string $bezeichnung = '';

    // ----- Formular „Arbeitsgang hinzufügen“ -----

    public ?int $agNummer = null;

    public string $agBezeichnung = '';

    public ?int $arbeitsplatzId = null;

    public ?float $ruestzeit = 0;

    public ?float $stueckzeit = null;

    // ----- Formular „Soll-Zeiten ändern“ -----

    /** Arbeitsgang, dessen Soll-Zeiten gerade bearbeitet werden (null = Formular zu) */
    public ?int $bearbeitetId = null;

    public ?float $neueRuestzeit = null;

    public ?float $neueStueckzeit = null;

    public string $aenderungBegruendung = '';

    // ----- Formular „Prüfmerkmal“ -----

    /** Arbeitsgang, dessen Prüfmerkmale gerade aufgeklappt sind (null = zu) */
    public ?int $merkmalPosition = null;

    /** null = neues Prüfmerkmal anlegen, sonst die ID des bearbeiteten */
    public ?int $merkmalId = null;

    public string $merkmalBezeichnung = '';

    /** „messwert“ (mit Sollwert und Grenzen) oder „sichtpruefung“ (i. O. / n. i. O.) */
    public string $merkmalArt = 'messwert';

    public ?float $merkmalSoll = null;

    public ?float $merkmalUnten = null;

    public ?float $merkmalOben = null;

    public string $merkmalEinheit = 'mm';

    /** null = immer prüfen, sonst nur, wenn der Kunde dieses Zertifikat fordert */
    public ?int $merkmalZertifikat = null;

    // =====================================================================
    // 1. Start, Artikel auswählen und anlegen
    // =====================================================================

    /** Läuft einmal beim Öffnen der Seite */
    public function mount(): void
    {
        // Ohne Artikel in der Adresse den ersten Artikel zeigen
        if ($this->artikel === '') {
            $this->artikel = Artikel::orderBy('artikelnummer')->value('artikelnummer') ?? '';
        }

        // Vorschläge im Formular „Arbeitsgang hinzufügen“
        $this->arbeitsplatzId = Arbeitsplatz::where('aktiv', true)->orderBy('nummer')->value('id');
        $this->naechsteAgNummer();
    }

    /** Knopf „Ansehen“ in der Artikelliste */
    public function auswaehlen(string $artikelnummer): void
    {
        $this->artikel = $artikelnummer;

        // Offene Formulare des vorherigen Artikels schließen
        $this->resetValidation();
        $this->bearbeitenAbbrechen();
        $this->merkmaleSchliessen();
        $this->naechsteAgNummer();
    }

    /** Formular „Neuer Artikel“ */
    public function artikelAnlegen(): void
    {
        $this->resetErrorBag();

        // Eingaben prüfen. unique = die Artikelnummer gibt es noch nicht.
        $daten = $this->validate([
            'artikelnummer' => ['required', 'string', 'max:20', 'unique:artikel,artikelnummer'],
            'bezeichnung' => ['required', 'string', 'max:100'],
        ]);

        Artikel::create($daten);

        // Den neuen Artikel gleich anzeigen und das Formular leeren
        $this->auswaehlen($daten['artikelnummer']);
        $this->reset('artikelnummer', 'bezeichnung');
    }

    // =====================================================================
    // 2. Arbeitsgänge im Arbeitsplan
    // =====================================================================

    /** Formular „Arbeitsgang hinzufügen“ */
    public function positionHinzufuegen(): void
    {
        $this->resetErrorBag();
        $artikel = Artikel::where('artikelnummer', $this->artikel)->firstOrFail();

        // Eingaben prüfen: AG-Nummer je Artikel nur einmal, nur aktive Arbeitsplätze
        $daten = $this->validate([
            'agNummer' => ['required', 'integer', 'min:1', 'max:9999', Rule::unique('arbeitsplan_position', 'ag_nummer')->where('artikel_id', $artikel->id)],
            'agBezeichnung' => ['required', 'string', 'max:80'],
            'arbeitsplatzId' => ['required', Rule::exists('arbeitsplatz', 'id')->where('aktiv', 1)],
            'ruestzeit' => ['required', 'numeric', 'min:0', 'max:99999'],
            'stueckzeit' => ['required', 'numeric', 'min:0', 'max:99999'],
        ]);

        $artikel->positionen()->create([
            'ag_nummer' => $daten['agNummer'],
            'bezeichnung' => $daten['agBezeichnung'],
            'arbeitsplatz_id' => $daten['arbeitsplatzId'],
            'ruestzeit_min' => $daten['ruestzeit'],
            'stueckzeit_min' => $daten['stueckzeit'],
        ]);

        // Formular für den nächsten Arbeitsgang vorbereiten
        $this->reset('agBezeichnung', 'stueckzeit');
        $this->ruestzeit = 0;
        $this->naechsteAgNummer();
    }

    /** Knopf „Entfernen“ bei einem Arbeitsgang */
    public function positionEntfernen(int $positionId): void
    {
        $this->resetErrorBag();
        $position = $this->position($positionId);

        // Steckt der Arbeitsgang schon in einem Auftrag, bleibt er (sonst fehlte den Aufträgen die Vorlage)
        if (DB::table('arbeitsgang')->where('arbeitsplan_position_id', $position->id)->exists()) {
            $this->addError('aktion', "AG {$position->ag_nummer} steckt schon in Aufträgen und bleibt deshalb im Arbeitsplan.");

            return;
        }

        $position->delete();
        $this->naechsteAgNummer();
    }

    // =====================================================================
    // 3. Soll-Zeiten ändern
    // =====================================================================

    /** Knopf „Bearbeiten“: Formular mit den bisherigen Zeiten öffnen */
    public function bearbeitenBeginnen(int $positionId): void
    {
        $this->resetErrorBag();
        $this->meldung = '';
        $this->merkmalPosition = null;

        $position = $this->position($positionId);
        $this->bearbeitetId = $position->id;
        $this->neueRuestzeit = (float) $position->ruestzeit_min;
        $this->neueStueckzeit = (float) $position->stueckzeit_min;
        $this->aenderungBegruendung = '';
    }

    /** Knopf „Abbrechen“: Formular schließen, nichts speichern */
    public function bearbeitenAbbrechen(): void
    {
        $this->reset('bearbeitetId', 'neueRuestzeit', 'neueStueckzeit', 'aenderungBegruendung');
    }

    /** Knopf „Änderung speichern“ */
    public function aenderungSpeichern(): void
    {
        $this->resetErrorBag();
        $position = $this->position((int) $this->bearbeitetId);

        // Eingaben prüfen: Zeiten ab 0, Begründung ist Pflicht
        $this->validate([
            'neueRuestzeit' => ['required', 'numeric', 'min:0', 'max:99999'],
            'neueStueckzeit' => ['required', 'numeric', 'min:0', 'max:99999'],
            'aenderungBegruendung' => ['required', 'string', 'max:255'],
        ]);

        // Die eigentliche Änderung mit Historie macht die Action
        $aenderungen = app(ArbeitsgangAendern::class)(
            auth()->user(),
            $position->id,
            (float) $this->neueRuestzeit,
            (float) $this->neueStueckzeit,
            $this->aenderungBegruendung,
        );

        // Meldung, z. B. „AG 20 Kanten: Rüstzeit von 20,00 auf 24,00 min geändert.“
        $text = collect($aenderungen)->map(fn (ArbeitsplanAenderung $aenderung) => $aenderung->beschreibung())->join(', ');
        $this->meldung = "AG {$position->ag_nummer} {$position->bezeichnung}: {$text} geändert. Neue Aufträge rechnen mit dem neuen Wert.";
        $this->bearbeitenAbbrechen();
    }

    /** Knopf „… übernehmen“ bei einem Vorschlag aus den Ist-Zeiten */
    public function uebernehmen(int $positionId, string $feld): void
    {
        $this->resetErrorBag();
        $aenderung = app(SollzeitUebernehmen::class)(auth()->user(), $positionId, $feld);

        $this->meldung = $aenderung->beschreibung().' geändert. Neue Aufträge rechnen mit dem neuen Wert.';
    }

    // =====================================================================
    // 4. Prüfmerkmale
    // =====================================================================

    /** Knopf „Prüfmerkmale pflegen“: Liste und leeres Formular unter dem Arbeitsgang aufklappen */
    public function merkmaleOeffnen(int $positionId): void
    {
        $this->resetErrorBag();
        $this->meldung = '';
        $this->bearbeitenAbbrechen();
        $this->merkmalPosition = $this->position($positionId)->id;
        $this->merkmalLeeren();
    }

    /** Knopf „Bearbeiten“ bei einem Prüfmerkmal: Formular mit seinen Werten füllen */
    public function merkmalBearbeiten(int $merkmalId): void
    {
        $this->resetErrorBag();
        $merkmal = $this->merkmal($merkmalId);

        $this->merkmalPosition = $merkmal->arbeitsplan_position_id;
        $this->merkmalId = $merkmal->id;
        $this->merkmalBezeichnung = $merkmal->bezeichnung;
        $this->merkmalArt = $merkmal->art;
        $this->merkmalEinheit = $merkmal->einheit ?? '';
        $this->merkmalZertifikat = $merkmal->zertifikatsart_id;

        // Die Datenbank liefert Dezimalzahlen als Text. Leere Werte bleiben leer.
        $this->merkmalSoll = $merkmal->sollwert === null ? null : (float) $merkmal->sollwert;
        $this->merkmalUnten = $merkmal->untere_grenze === null ? null : (float) $merkmal->untere_grenze;
        $this->merkmalOben = $merkmal->obere_grenze === null ? null : (float) $merkmal->obere_grenze;
    }

    /** Knopf „Prüfmerkmal hinzufügen“ oder „Änderung speichern“ */
    public function merkmalSpeichern(): void
    {
        $this->resetErrorBag();
        $position = $this->position((int) $this->merkmalPosition);
        $messwert = $this->merkmalArt === 'messwert';

        // Regeln für alle Prüfmerkmale
        $regeln = [
            'merkmalBezeichnung' => ['required', 'string', 'max:120'],
            'merkmalArt' => ['required', Rule::in(['messwert', 'sichtpruefung'])],
            'merkmalEinheit' => ['nullable', 'string', 'max:10'],
            'merkmalZertifikat' => ['nullable', 'integer', 'exists:zertifikatsart,id'],
        ];

        // Zusätzlich beim Messwert: beide Grenzen nötig, die obere darf nicht unter der unteren liegen (gte = größer oder gleich)
        if ($messwert) {
            $regeln['merkmalSoll'] = ['nullable', 'numeric', 'between:-9999999,9999999'];
            $regeln['merkmalUnten'] = ['required', 'numeric', 'between:-9999999,9999999'];
            $regeln['merkmalOben'] = ['required', 'numeric', 'between:-9999999,9999999', 'gte:merkmalUnten'];
        }

        $this->validate($regeln);

        // Werte für die Tabelle pruefmerkmal. Eine Sichtprüfung hat keinen Sollwert, keine Grenzen und keine Einheit.
        $werte = [
            'bezeichnung' => $this->merkmalBezeichnung,
            'art' => $this->merkmalArt,
            'sollwert' => $messwert ? $this->merkmalSoll : null,
            'untere_grenze' => $messwert ? $this->merkmalUnten : null,
            'obere_grenze' => $messwert ? $this->merkmalOben : null,
            'einheit' => $messwert && $this->merkmalEinheit !== '' ? $this->merkmalEinheit : null,
            'zertifikatsart_id' => $this->merkmalZertifikat ?: null,
        ];

        if ($this->merkmalId) {
            // Bestehendes Prüfmerkmal ändern
            $this->merkmal($this->merkmalId)->update($werte);
            $this->meldung = "Prüfmerkmal „{$werte['bezeichnung']}“ bei AG {$position->ag_nummer} geändert. Neue Aufträge prüfen den neuen Stand.";
        } else {
            // Neues Prüfmerkmal hinten anhängen (Reihenfolge = bisher höchste + 1)
            $werte['reihenfolge'] = (int) $position->pruefmerkmale()->max('reihenfolge') + 1;
            $position->pruefmerkmale()->create($werte);
            $this->meldung = "Prüfmerkmal „{$werte['bezeichnung']}“ bei AG {$position->ag_nummer} angelegt. Es kommt bei neuen Aufträgen in die Checkliste.";
        }

        $this->merkmalLeeren();
    }

    /**
     * Knopf „Löschen“ bei einem Prüfmerkmal.
     * Bestehende Aufträge behalten ihre kopierten Prüfpunkte. Die Datenbank setzt dort nur den Verweis auf die Vorlage auf leer.
     */
    public function merkmalLoeschen(int $merkmalId): void
    {
        $this->resetErrorBag();
        $merkmal = $this->merkmal($merkmalId);
        $merkmal->delete();
        $this->meldung = "Prüfmerkmal „{$merkmal->bezeichnung}“ entfernt. Bestehende Aufträge behalten ihre Prüfpunkte.";

        // Wurde gerade dieses Merkmal bearbeitet, das Formular leeren
        if ($this->merkmalId === $merkmalId) {
            $this->merkmalLeeren();
        }
    }

    /** Knopf „Schließen“ */
    public function merkmaleSchliessen(): void
    {
        $this->resetErrorBag();
        $this->merkmalPosition = null;
        $this->merkmalLeeren();
    }

    /** Formular für ein neues Prüfmerkmal leeren, Vorgabe: Messwert in mm, immer prüfen */
    private function merkmalLeeren(): void
    {
        $this->reset('merkmalId', 'merkmalBezeichnung', 'merkmalSoll', 'merkmalUnten', 'merkmalOben', 'merkmalZertifikat');
        $this->merkmalArt = 'messwert';
        $this->merkmalEinheit = 'mm';
    }

    // =====================================================================
    // Hilfsfunktionen
    // =====================================================================

    /**
     * Arbeitsgang laden, aber nur, wenn er zum gewählten Artikel gehört.
     * Schutz: Eine veränderte Anfrage kann so keinen Arbeitsgang eines anderen Artikels ändern.
     */
    private function position(int $positionId): ArbeitsplanPosition
    {
        return ArbeitsplanPosition::whereHas('artikel', fn ($artikel) => $artikel->where('artikelnummer', $this->artikel))
            ->findOrFail($positionId);
    }

    /** Prüfmerkmal laden, auch nur aus dem Arbeitsplan des gewählten Artikels */
    private function merkmal(int $merkmalId): Pruefmerkmal
    {
        return Pruefmerkmal::whereHas('position.artikel', fn ($artikel) => $artikel->where('artikelnummer', $this->artikel))
            ->findOrFail($merkmalId);
    }

    /** Vorschlag für die nächste AG-Nummer: die nächste Zehnerzahl über der höchsten, z. B. 40 → 50 */
    private function naechsteAgNummer(): void
    {
        $hoechste = (int) ArbeitsplanPosition::whereHas('artikel', fn ($artikel) => $artikel->where('artikelnummer', $this->artikel))
            ->max('ag_nummer');

        $this->agNummer = intdiv($hoechste, 10) * 10 + 10;
    }

    // =====================================================================
    // Anzeige
    // =====================================================================

    /** Daten für die Seite laden. Livewire ruft render() nach jedem Klick neu auf. */
    public function render(): View
    {
        // Gewählter Artikel mit Arbeitsplan, Arbeitsplätzen, Prüfmerkmalen und deren Zertifikaten
        $gewaehlt = Artikel::with(['positionen.arbeitsplatz', 'positionen.pruefmerkmale.zertifikatsart'])
            ->where('artikelnummer', $this->artikel)
            ->first();

        // Soll-Zeit-Vorschläge aller Artikel aus der Sicht v_sollzeit_vorschlag
        $vorschlaege = DB::table('v_sollzeit_vorschlag')->get();

        // Anzahl offener Vorschläge je Artikel, für die Spalte „Abgleich mit Ist-Zeiten“ in der Artikelliste
        $offeneVorschlaege = $vorschlaege
            ->filter(fn ($vorschlag) => $vorschlag->vorschlag_ruestzeit_min !== null || $vorschlag->vorschlag_stueckzeit_min !== null)
            ->countBy('artikelnummer');

        // Historie der Soll-Zeiten des gewählten Artikels, neueste zuerst
        $historie = ArbeitsplanAenderung::with(['position', 'geaendertVon'])
            ->whereHas('position.artikel', fn ($artikel) => $artikel->where('artikelnummer', $this->artikel))
            ->orderByDesc('geaendert_am')
            ->get();

        return view('livewire.arbeitsplaene', [
            'liste' => Artikel::with('positionen')->orderBy('artikelnummer')->get(),
            'gewaehlt' => $gewaehlt,
            'vorschlaege' => $vorschlaege->where('artikelnummer', $this->artikel)->sortBy('ag_nummer'),
            'offeneVorschlaege' => $offeneVorschlaege,
            'historie' => $historie,
            'plaetze' => Arbeitsplatz::where('aktiv', true)->orderBy('nummer')->get(),
            'zertifikatsarten' => Zertifikatsart::orderBy('kuerzel')->get(),
        ])->layout('layouts::production', ['title' => 'Artikel & Arbeitspläne']);
    }
}
