<?php

namespace App\Livewire;

use App\Livewire\Concerns\BrauchtRecht;
use Illuminate\Contracts\View\View;
use Illuminate\Support\Facades\DB;
use Livewire\Attributes\Url;
use Livewire\Component;

/**
 * Seite „Aufträge“: Übersicht aller Fertigungsaufträge (Anwendungsfall 13).
 * Die Anzeige steht in resources/views/livewire/auftraege.blade.php.
 *
 * - Links die Suche nach Auftrag, Artikel oder Kunde
 * - Daneben der Status als Knöpfe mit Anzahl
 * - Spalte „Aktueller Prozess“: an welchem Arbeitsplatz jedes Teil gerade ist
 *
 * Die Zahlen je Auftrag (Soll-Zeit, Ist-Zeit, erledigte Arbeitsgänge) liefert die Sicht v_auftragsuebersicht.
 */
class Auftraege extends Component
{
    use BrauchtRecht;

    protected string $recht = 'auftraege';

    /** Status, die als „offen“ gelten: Der Auftrag ist weder fertig noch storniert */
    private const OFFEN = ['angelegt', 'freigegeben', 'in_arbeit', 'messen'];

    /** Status in der Reihenfolge der Knöpfe */
    private const STATUS = ['angelegt', 'freigegeben', 'in_arbeit', 'messen', 'fertig', 'storniert'];

    /** Suchtext. #[Url] schreibt ihn in die Adresse, so bleibt der Filter beim Neuladen erhalten. */
    #[Url]
    public string $suche = '';

    /** Gewählter Status-Knopf: leer = alle, „offen“ = alle offenen, sonst ein einzelner Status */
    #[Url]
    public string $status = '';

    /** Knopf „Filter zurücksetzen“ */
    public function zuruecksetzen(): void
    {
        $this->reset('suche', 'status');
    }

    public function render(): View
    {
        // 1. Aufträge laden und filtern
        $abfrage = DB::table('v_auftragsuebersicht');

        // Suche: Der Text darf in Auftragsnummer, Artikelnummer, Artikelname oder Kunde vorkommen.
        // LIKE '%text%' findet den Text an beliebiger Stelle.
        $suche = trim($this->suche);
        if ($suche !== '') {
            $muster = '%'.addcslashes($suche, '%_\\').'%';   // % und _ im Suchtext sind Zeichen, keine Platzhalter
            $abfrage->where(function ($oder) use ($muster) {
                $oder->where('auftragsnummer', 'like', $muster)
                    ->orWhere('artikelnummer', 'like', $muster)
                    ->orWhere('artikel', 'like', $muster)
                    ->orWhere('kunde', 'like', $muster);
            });
        }

        // Status-Knopf
        if ($this->status === 'offen') {
            $abfrage->whereIn('status', self::OFFEN);
        } elseif ($this->status !== '') {
            $abfrage->where('status', $this->status);
        }

        // Sortierung: laufende Aufträge oben, dann nach Liefertermin
        $auftraege = $abfrage
            ->orderByRaw("FIELD(status, 'messen', 'in_arbeit', 'freigegeben', 'angelegt', 'fertig', 'storniert')")
            ->orderBy('liefertermin')
            ->get();

        // 2. Aktueller Prozess: je Auftrag der erste Arbeitsgang, der noch nicht erledigt ist, mit seinem Arbeitsplatz
        $aktuell = DB::table('arbeitsgang as ag')
            ->join('arbeitsplatz as ap', 'ap.id', '=', 'ag.arbeitsplatz_id')
            ->whereIn('ag.fertigungsauftrag_id', $auftraege->pluck('fertigungsauftrag_id'))
            ->where('ag.status', '<>', 'erledigt')
            ->orderBy('ag.ag_nummer')
            ->get(['ag.fertigungsauftrag_id', 'ag.ag_nummer', 'ag.bezeichnung', 'ag.status', 'ap.bezeichnung as arbeitsplatz'])
            ->unique('fertigungsauftrag_id')   // nur der erste je Auftrag
            ->keyBy('fertigungsauftrag_id');   // zum Nachschlagen per Auftrags-ID

        // 3. Status-Knöpfe mit Anzahl über alle Aufträge (unabhängig vom Filter)
        $anzahl = DB::table('v_auftragsuebersicht')
            ->selectRaw('status, COUNT(*) AS anzahl')
            ->groupBy('status')
            ->pluck('anzahl', 'status');

        $knoepfe = [
            '' => ['Alle', (int) $anzahl->sum()],
            'offen' => ['Offen', (int) $anzahl->only(self::OFFEN)->sum()],
        ];
        foreach (self::STATUS as $status) {
            $knoepfe[$status] = [status_text($status), (int) $anzahl->get($status, 0)];
        }

        return view('livewire.auftraege', [
            'auftraege' => $auftraege,
            'aktuell' => $aktuell,
            'knoepfe' => $knoepfe,
            'gesamt' => (int) $anzahl->sum(),
            'gefiltert' => $suche !== '' || $this->status !== '',
        ])->layout('layouts::production', ['title' => 'Aufträge']);
    }
}
