<?php

namespace App\Livewire;

use App\Livewire\Concerns\BrauchtRecht;
use App\Models\Zertifikatsart;
use App\Support\Zertifikate;
use Illuminate\Contracts\View\View;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Livewire\Attributes\Locked;
use Livewire\Component;

/**
 * Seite „Zertifikatsvorlagen“: welche Zertifikate ein Kunde bei der Auftragsanlage fordern kann.
 * Die Anzeige steht in resources/views/livewire/zertifikatsvorlagen.blade.php.
 *
 * - Zertifikate nach DIN EN 10204 (2.1, 2.2, 3.1) sind fest vorgegeben.
 * - Eigene Zertifikate legt die Arbeitsvorbereitung an, z. B. ein Lackprüfprotokoll.
 * - Für welche Artikel ein Zertifikat gilt, ergibt sich aus seinen Prüfmerkmalen (siehe App\Support\Zertifikate).
 *
 * Die Meisterin sieht die Seite nur. Ändern darf, wer das Recht zertifikatsvorlage.anlegen hat.
 */
class Zertifikatsvorlagen extends Component
{
    use BrauchtRecht;

    protected string $recht = 'zertifikatsvorlagen';

    /** Zertifikat im Formular: null = neues Zertifikat, sonst seine ID. Locked: Der Browser darf die ID nicht ändern, sonst ließe sich ein DIN-Zertifikat überschreiben. */
    #[Locked]
    public ?int $bearbeitetId = null;

    // ----- Formularfelder -----

    public string $kuerzel = '';

    public string $bezeichnung = '';

    public string $beschreibung = '';

    /** Rückmeldung nach Speichern oder Löschen */
    public string $meldung = '';

    /**
     * Knöpfe „Bearbeiten“ (mit ID) und „+ Neues Zertifikat“ (mit null):
     * Formular mit den Werten füllen oder leeren
     */
    public function bearbeiten(?int $id): void
    {
        $this->pruefeRecht('zertifikatsvorlage.anlegen');
        $this->resetErrorBag();
        $this->meldung = '';

        if ($id === null) {
            // Neues Zertifikat: leeres Formular
            $this->formularLeeren();

            return;
        }

        $zertifikat = Zertifikatsart::findOrFail($id);

        // Zertifikate nach DIN lassen sich nicht bearbeiten
        if (Zertifikate::istNorm($zertifikat)) {
            $this->addError('aktion', 'Zertifikate nach DIN EN 10204 sind fest vorgegeben.');

            return;
        }

        $this->bearbeitetId = $zertifikat->id;
        $this->kuerzel = $zertifikat->kuerzel;
        $this->bezeichnung = $zertifikat->bezeichnung;
        $this->beschreibung = $zertifikat->beschreibung ?? '';
    }

    /** Knopf „Speichern“ */
    public function speichern(): void
    {
        $this->pruefeRecht('zertifikatsvorlage.anlegen');
        $this->resetErrorBag();

        // Kürzel immer in Großbuchstaben, z. B. „mp“ → „MP“
        $this->kuerzel = mb_strtoupper(trim($this->kuerzel));

        // Eingaben prüfen: Kürzel nur einmal (außer beim Zertifikat selbst) und nicht 2.1, 2.2 oder 3.1
        $daten = $this->validate([
            'kuerzel' => ['required', 'string', 'max:10', Rule::unique('zertifikatsart', 'kuerzel')->ignore($this->bearbeitetId), Rule::notIn(Zertifikate::NORM)],
            'bezeichnung' => ['required', 'string', 'max:80'],
            'beschreibung' => ['nullable', 'string', 'max:255'],
        ]);

        if ($this->bearbeitetId) {
            // Bestehendes Zertifikat ändern
            Zertifikatsart::findOrFail($this->bearbeitetId)->update($daten);
            $this->meldung = "Zertifikat {$daten['kuerzel']} gespeichert.";
        } else {
            // Neues Zertifikat anlegen
            Zertifikatsart::create($daten);
            $this->meldung = "Zertifikat {$daten['kuerzel']} angelegt. Ohne Prüfmerkmale gilt es für alle Artikel. "
                .'Unter „Artikel & Arbeitspläne“ beim passenden Arbeitsgang ein Prüfmerkmal mit diesem Zertifikat anlegen, dann gilt es nur für diese Artikel.';
        }

        $this->formularLeeren();
    }

    /**
     * Knopf „Löschen“. Gelöscht wird nur, was niemand mehr braucht:
     * kein Zertifikat nach DIN, keins, das ein Auftrag fordert, und keins mit Prüfmerkmalen.
     */
    public function loeschen(int $id): void
    {
        $this->pruefeRecht('zertifikatsvorlage.anlegen');
        $this->resetErrorBag();
        $this->meldung = '';
        $zertifikat = Zertifikatsart::findOrFail($id);

        // Sperre 1: Norm
        if (Zertifikate::istNorm($zertifikat)) {
            $this->addError('aktion', 'Zertifikate nach DIN EN 10204 lassen sich nicht löschen.');

            return;
        }

        // Sperre 2: Ein Auftrag fordert das Zertifikat. Die Meldung nennt die Aufträge.
        $auftraege = DB::table('auftrag_zertifikat')
            ->join('fertigungsauftrag', 'fertigungsauftrag.id', '=', 'auftrag_zertifikat.fertigungsauftrag_id')
            ->where('zertifikatsart_id', $id)
            ->orderBy('auftragsnummer')
            ->pluck('auftragsnummer');
        if ($auftraege->isNotEmpty()) {
            $this->addError('aktion', "{$zertifikat->kuerzel} wird in {$auftraege->join(', ')} gefordert und bleibt deshalb.");

            return;
        }

        // Sperre 3: Es gibt noch Prüfmerkmale mit diesem Zertifikat
        if (DB::table('pruefmerkmal')->where('zertifikatsart_id', $id)->exists()) {
            $this->addError('aktion', "{$zertifikat->kuerzel} hat noch Prüfmerkmale im Arbeitsplan. Bitte diese zuerst unter „Artikel & Arbeitspläne“ entfernen.");

            return;
        }

        $zertifikat->delete();
        $this->meldung = "Zertifikat {$zertifikat->kuerzel} {$zertifikat->bezeichnung} wurde gelöscht.";

        // Stand das gelöschte Zertifikat im Formular, das Formular leeren
        if ($this->bearbeitetId === $id) {
            $this->formularLeeren();
        }
    }

    private function formularLeeren(): void
    {
        $this->reset('bearbeitetId', 'kuerzel', 'bezeichnung', 'beschreibung');
    }

    public function render(): View
    {
        // Prüfmerkmale mit Zertifikat, gruppiert je Zertifikat. Daraus ergeben sich die Spalten „Gilt für“ und „Prüfmerkmale“.
        $merkmale = DB::table('pruefmerkmal')
            ->join('arbeitsplan_position', 'arbeitsplan_position.id', '=', 'pruefmerkmal.arbeitsplan_position_id')
            ->join('artikel', 'artikel.id', '=', 'arbeitsplan_position.artikel_id')
            ->whereNotNull('pruefmerkmal.zertifikatsart_id')
            ->orderBy('artikel.artikelnummer')
            ->orderBy('arbeitsplan_position.ag_nummer')
            ->orderBy('pruefmerkmal.reihenfolge')
            ->get(['pruefmerkmal.zertifikatsart_id', 'pruefmerkmal.bezeichnung', 'artikel.artikelnummer', 'arbeitsplan_position.ag_nummer'])
            ->groupBy('zertifikatsart_id');

        // In wie vielen Aufträgen jedes Zertifikat gefordert wird
        $verwendet = DB::table('auftrag_zertifikat')
            ->selectRaw('zertifikatsart_id, COUNT(*) AS anzahl')
            ->groupBy('zertifikatsart_id')
            ->pluck('anzahl', 'zertifikatsart_id');

        return view('livewire.zertifikatsvorlagen', [
            'zertifikate' => Zertifikatsart::orderBy('kuerzel')->get(),
            'merkmale' => $merkmale,
            'verwendet' => $verwendet,
            'darfAendern' => $this->darf('zertifikatsvorlage.anlegen'),
        ])->layout('layouts::production', ['title' => 'Zertifikatsvorlagen']);
    }
}
