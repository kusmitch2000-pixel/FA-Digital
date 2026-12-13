<?php

namespace App\Livewire;

use App\Livewire\Concerns\BrauchtRecht;
use App\Models\Arbeitsgang;
use App\Models\ArbeitsplanPosition;
use App\Models\Arbeitsplatz;
use Illuminate\Contracts\View\View;
use Illuminate\Validation\Rule;
use Livewire\Component;

/**
 * Seite „Arbeitsplätze“ (Anwendungsfall 3): Arbeitsplätze mit Kostenstelle und Stundensatz anlegen und ändern.
 * Die Anzeige steht in resources/views/livewire/arbeitsplaetze.blade.php.
 *
 * Neue Aufträge kopieren den Stundensatz beim Anlegen. Ein geänderter Satz gilt deshalb nur für neue Aufträge.
 */
class Arbeitsplaetze extends Component
{
    use BrauchtRecht;

    protected string $recht = 'arbeitsplaetze';

    /** Arbeitsplatz im Formular: null = neuer Arbeitsplatz, sonst seine ID */
    public ?int $ausgewaehlt = null;

    // ----- Formularfelder -----

    public string $nummer = '';

    public string $bezeichnung = '';

    public string $kostenstelle = '';

    public ?float $stundensatz = null;

    public bool $aktiv = true;

    /**
     * Knöpfe „Bearbeiten“ (mit ID) und „+ Neuer Arbeitsplatz“ (mit null):
     * Formular mit den Werten des Arbeitsplatzes füllen oder leeren
     */
    public function bearbeiten(?int $id): void
    {
        $this->resetValidation();

        if ($id === null) {
            // Neuer Arbeitsplatz: leeres Formular
            $this->ausgewaehlt = null;
            $this->nummer = '';
            $this->bezeichnung = '';
            $this->kostenstelle = '';
            $this->stundensatz = null;
            $this->aktiv = true;

            return;
        }

        // Vorhandener Arbeitsplatz: Werte ins Formular
        $platz = Arbeitsplatz::findOrFail($id);
        $this->ausgewaehlt = $platz->id;
        $this->nummer = $platz->nummer;
        $this->bezeichnung = $platz->bezeichnung;
        $this->kostenstelle = $platz->kostenstelle;
        $this->stundensatz = (float) $platz->stundensatz;
        $this->aktiv = $platz->aktiv;
    }

    /** Knopf „Speichern“ */
    public function speichern(): void
    {
        $this->resetErrorBag();

        // Eingaben prüfen. Die Nummer darf es nur einmal geben (ignore = außer beim Arbeitsplatz selbst).
        $daten = $this->validate([
            'nummer' => ['required', 'string', 'max:10', Rule::unique('arbeitsplatz', 'nummer')->ignore($this->ausgewaehlt)],
            'bezeichnung' => ['required', 'string', 'max:80'],
            'kostenstelle' => ['required', 'string', 'max:10'],
            'stundensatz' => ['required', 'numeric', 'min:0', 'max:999999'],
            'aktiv' => ['boolean'],
        ]);

        // Ein Arbeitsplatz, der noch gebraucht wird, bleibt aktiv. Sonst verschwinden seine Arbeitsgänge aus Terminal und Hallenansicht.
        if (! $daten['aktiv'] && $this->ausgewaehlt && (
            ArbeitsplanPosition::where('arbeitsplatz_id', $this->ausgewaehlt)->exists()
            || Arbeitsgang::where('arbeitsplatz_id', $this->ausgewaehlt)->where('status', '<>', 'erledigt')->whereHas('auftrag', fn ($auftrag) => $auftrag->where('status', '<>', 'storniert'))->exists()
        )) {
            $this->addError('aktiv', 'Der Arbeitsplatz steht noch in einem Arbeitsplan oder hat offene Arbeitsgänge. Bitte erst dort einen anderen Arbeitsplatz eintragen.');

            return;
        }

        // updateOrCreate: Gibt es den Arbeitsplatz, wird er geändert, sonst neu angelegt
        $platz = Arbeitsplatz::updateOrCreate(['id' => $this->ausgewaehlt], $daten);
        $this->ausgewaehlt = $platz->id;

        session()->flash('status', "Arbeitsplatz {$platz->nummer} gespeichert.");
    }

    public function render(): View
    {
        return view('livewire.arbeitsplaetze', ['plaetze' => Arbeitsplatz::orderBy('nummer')->get()])
            ->layout('layouts::production', ['title' => 'Arbeitsplätze']);
    }
}
