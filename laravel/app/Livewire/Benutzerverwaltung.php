<?php

namespace App\Livewire;

use App\Livewire\Concerns\BrauchtRecht;
use App\Models\Benutzer;
use Illuminate\Contracts\View\View;
use Illuminate\Support\Arr;
use Illuminate\Validation\Rule;
use Livewire\Attributes\Locked;
use Livewire\Component;

/** Benutzerverwaltung (Anwendungsfall 12, Admin): Konten anlegen, ändern, sperren und Passwörter neu setzen */
class Benutzerverwaltung extends Component
{
    use BrauchtRecht;

    protected string $recht = 'benutzer';

    /** Benutzer im Formular: null = neuer Benutzer, sonst seine ID. Locked: Der Browser darf die ID nicht ändern. */
    #[Locked]
    public ?int $bearbeitetId = null;

    public string $personalnummer = '';

    public string $vorname = '';

    public string $nachname = '';

    public string $email = '';

    public string $rolle = 'werker';

    public string $passwort = '';

    /** Neues Passwort für ein bestehendes Konto */
    public ?int $passwortFuer = null;

    public string $neuesPasswort = '';

    /** Knopf „Bearbeiten“: Formular mit den Werten des Benutzers füllen */
    public function bearbeiten(int $id): void
    {
        $this->resetErrorBag();
        $benutzer = Benutzer::findOrFail($id);
        $this->bearbeitetId = $benutzer->id;
        $this->fill($benutzer->only('personalnummer', 'vorname', 'nachname', 'email', 'rolle'));
    }

    /** Knopf „Abbrechen“: Formular leeren, nichts speichern */
    public function abbrechen(): void
    {
        $this->resetErrorBag();
        $this->reset('bearbeitetId', 'personalnummer', 'vorname', 'nachname', 'email', 'rolle', 'passwort');
    }

    /** Knopf „Benutzer anlegen“ oder „Änderung speichern“ */
    public function speichern(): void
    {
        $this->resetErrorBag();

        // Personalnummer und E-Mail gibt es nur einmal (ignore = außer beim Benutzer selbst). Ein Passwort braucht nur ein neues Konto.
        $daten = $this->validate([
            'personalnummer' => ['required', 'string', 'max:10', Rule::unique('benutzer', 'personalnummer')->ignore($this->bearbeitetId)],
            'vorname' => ['required', 'string', 'max:50'],
            'nachname' => ['required', 'string', 'max:50'],
            'email' => ['required', 'email', 'max:100', Rule::unique('benutzer', 'email')->ignore($this->bearbeitetId)],
            'rolle' => ['required', Rule::in(array_keys(config('fa.rollen')))],
            'passwort' => $this->bearbeitetId ? ['nullable'] : ['required', 'string', 'min:10'],
        ]);

        if ($this->bearbeitetId) {
            $benutzer = Benutzer::findOrFail($this->bearbeitetId);

            // Sonst könnte sich der letzte Admin selbst aussperren
            if ($benutzer->is(auth()->user()) && $daten['rolle'] !== $benutzer->rolle) {
                $this->addError('rolle', 'Die eigene Rolle lässt sich nicht ändern.');

                return;
            }

            $benutzer->update(Arr::except($daten, 'passwort'));
            session()->flash('status', "{$daten['vorname']} {$daten['nachname']} gespeichert.");
        } else {
            // Der Cast "hashed" im Model speichert nur den Hash, nie das Passwort selbst
            Benutzer::create([...Arr::except($daten, 'passwort'), 'passwort_hash' => $daten['passwort'], 'aktiv' => true]);
            session()->flash('status', "{$daten['vorname']} {$daten['nachname']} kann sich jetzt anmelden.");
        }

        $this->reset('bearbeitetId', 'personalnummer', 'vorname', 'nachname', 'email', 'rolle', 'passwort');
    }

    public function aktivUmschalten(int $id): void
    {
        $this->resetErrorBag();
        $benutzer = Benutzer::findOrFail($id);

        if ($benutzer->is(auth()->user())) {
            $this->addError('aktion', 'Das eigene Konto lässt sich nicht sperren.');

            return;
        }

        $benutzer->update(['aktiv' => ! $benutzer->aktiv]);
    }

    public function passwortSetzen(): void
    {
        $this->resetErrorBag();
        $this->validate(['passwortFuer' => ['required', 'exists:benutzer,id'], 'neuesPasswort' => ['required', 'string', 'min:10']]);

        $benutzer = Benutzer::findOrFail($this->passwortFuer);
        $benutzer->update(['passwort_hash' => $this->neuesPasswort]);

        $this->reset('passwortFuer', 'neuesPasswort');
        session()->flash('status', "Neues Passwort für {$benutzer->name} gespeichert.");
    }

    public function render(): View
    {
        return view('livewire.benutzerverwaltung', [
            'benutzer' => Benutzer::orderByDesc('aktiv')->orderBy('nachname')->get(),
            'rollen' => config('fa.rollen'),
        ])->layout('layouts::production', ['title' => 'Benutzer']);
    }
}
