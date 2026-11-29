<?php

namespace App\Livewire;

use App\Actions\Fertigung\AuftragAnlegen as AuftragAnlegenAktion;
use App\Livewire\Concerns\BrauchtRecht;
use App\Models\Artikel;
use App\Support\Zertifikate;
use Illuminate\Contracts\View\View;
use Illuminate\Validation\Rule;
use Livewire\Component;

/**
 * Seite „Auftrag anlegen“ (Anwendungsfall 4), nur für die Arbeitsvorbereitung und den Admin.
 * Die Anzeige steht in resources/views/livewire/auftrag-anlegen.blade.php.
 *
 * Die Arbeitsvorbereitung wählt Artikel, Menge, Liefertermin und die Zertifikate, die der Kunde fordert.
 * Darunter zeigt eine Vorschau Arbeitsgänge, Soll-Kosten und Prüfpunkte. Sie rechnet bei jeder Eingabe neu.
 * Das eigentliche Anlegen macht die Action App\Actions\Fertigung\AuftragAnlegen.
 */
class AuftragAnlegen extends Component
{
    use BrauchtRecht;

    protected string $recht = 'auftrag.anlegen';

    // ----- Formularfelder (mit wire:model verbunden) -----

    public ?int $artikelId = null;

    public ?int $menge = 1;

    public string $liefertermin = '';

    public string $kunde = '';

    public string $bemerkung = '';

    /** @var array<int, string> IDs der angekreuzten Zertifikate (Checkboxen liefern Text, z. B. "3") */
    public array $zertifikate = [];

    /** Startwerte beim Öffnen: erster Artikel, Liefertermin in zwei Wochen */
    public function mount(): void
    {
        $this->artikelId = Artikel::where('aktiv', true)->orderBy('artikelnummer')->value('id');
        $this->liefertermin = now()->addWeeks(2)->toDateString();
    }

    /**
     * Livewire ruft diese Methode automatisch auf, wenn sich $artikelId ändert (updated + Name der Eigenschaft).
     * Zertifikate, die für den neuen Artikel nicht gelten, werden abgewählt.
     */
    public function updatedArtikelId(): void
    {
        $erlaubt = Zertifikate::fuerArtikel($this->artikelId)->pluck('id')->all();

        $behalten = [];
        foreach ($this->zertifikate as $id) {
            if (in_array((int) $id, $erlaubt)) {
                $behalten[] = $id;
            }
        }
        $this->zertifikate = $behalten;
    }

    /**
     * Knöpfe „Speichern“ ($freigeben = false) und „Speichern und freigeben“ ($freigeben = true)
     */
    public function speichern(bool $freigeben = false): void
    {
        $this->resetErrorBag();

        // 1. Eingaben prüfen. Bei einem Fehler bricht validate() ab und zeigt die Meldung am Feld.
        //    after_or_equal:today = Liefertermin nicht in der Vergangenheit
        $this->validate([
            'artikelId' => ['required', 'integer', Rule::exists('artikel', 'id')->where('aktiv', 1)],
            'menge' => ['required', 'integer', 'min:1', 'max:100000'],
            'liefertermin' => ['required', 'date', 'after_or_equal:today'],
            'kunde' => ['nullable', 'string', 'max:100'],
            'bemerkung' => ['nullable', 'string', 'max:255'],
            'zertifikate' => ['array'],
            'zertifikate.*' => ['integer', 'exists:zertifikatsart,id'],
        ]);

        // 2. Auftrag anlegen (Arbeitsgänge, Zertifikate und Checkliste macht die Action)
        $auftrag = app(AuftragAnlegenAktion::class)(
            auth()->user(),
            [
                'artikel_id' => (int) $this->artikelId,
                'menge' => (int) $this->menge,
                'liefertermin' => $this->liefertermin,
                'kunde' => $this->kunde,
                'bemerkung' => $this->bemerkung,
            ],
            $this->zertifikatIds(),
            $freigeben,
        );

        // 3. Meldung für die nächste Seite merken und zum neuen Auftrag wechseln
        $text = $freigeben ? 'angelegt und freigegeben.' : 'angelegt. Zum Starten noch freigeben.';
        session()->flash('status', "Auftrag {$auftrag->auftragsnummer} ist {$text}");
        $this->redirectRoute('auftrag', $auftrag);
    }

    /** @return list<int> die angekreuzten Zertifikate als Zahlen */
    private function zertifikatIds(): array
    {
        return array_values(array_map('intval', $this->zertifikate));
    }

    /** Daten für die Seite. Läuft nach jeder Eingabe neu, deshalb ist die Vorschau immer aktuell. */
    public function render(): View
    {
        // Alle aktiven Artikel mit Arbeitsplan, Arbeitsplatz und Prüfmerkmalen
        $artikel = Artikel::with('positionen.arbeitsplatz', 'positionen.pruefmerkmale.zertifikatsart')
            ->where('aktiv', true)
            ->orderBy('artikelnummer')
            ->get();
        $gewaehlt = $artikel->firstWhere('id', (int) $this->artikelId);
        $zertifikate = $this->zertifikatIds();
        $menge = max(0, (int) $this->menge);

        // Vorschau: eine Zeile je Arbeitsgang des gewählten Artikels
        $vorschau = collect();
        foreach ($gewaehlt->positionen ?? [] as $position) {
            // Soll-Zeit = Rüstzeit + Menge × Stückzeit (in Minuten)
            $sollZeit = (float) $position->ruestzeit_min + $menge * (float) $position->stueckzeit_min;

            // Soll-Kosten = Soll-Zeit in Stunden × Stundensatz des Arbeitsplatzes
            $sollKosten = round($sollZeit / 60 * (float) $position->arbeitsplatz->stundensatz, 2);

            // Prüfpunkte: Merkmale ohne Zertifikat immer, die anderen nur bei angekreuztem Zertifikat
            $pruefpunkte = $position->pruefmerkmale->filter(
                fn ($merkmal) => $merkmal->zertifikatsart_id === null || in_array($merkmal->zertifikatsart_id, $zertifikate, true)
            );

            $vorschau->push((object) [
                'position' => $position,
                'soll_zeit' => $sollZeit,
                'soll_kosten' => $sollKosten,
                'pruefpunkte' => $pruefpunkte,
            ]);
        }

        return view('livewire.auftrag-anlegen', [
            'artikel' => $artikel,
            'vorschau' => $vorschau,
            // Nur Zertifikate anbieten, die für den gewählten Artikel gelten
            'zertifikatsarten' => Zertifikate::fuerArtikel($this->artikelId),
        ])->layout('layouts::production', ['title' => 'Auftrag anlegen']);
    }
}
