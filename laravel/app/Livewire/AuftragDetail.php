<?php

namespace App\Livewire;

use App\Actions\Fertigung\AuftragAendern;
use App\Actions\Fertigung\Buchungskorrektur;
use App\Actions\Fertigung\Statuswechsel;
use App\Livewire\Concerns\BrauchtRecht;
use App\Models\Benutzer;
use App\Models\Fertigungsauftrag;
use App\Models\Unterbrechung;
use App\Models\Zeitbuchung;
use App\Support\Zertifikate;
use Illuminate\Contracts\View\View;
use Illuminate\Support\Facades\DB;
use Livewire\Component;

/**
 * Auftragsdetail: Kopfdaten, Arbeitsgänge mit Soll und Ist, Checkliste, Zertifikate und alle Buchungen.
 * Die Arbeitsvorbereitung gibt hier frei, ändert den Auftrag vor dem Start oder storniert. Der Meister trägt Buchungen nach
 * oder korrigiert sie (Anwendungsfall 6).
 */
class AuftragDetail extends Component
{
    use BrauchtRecht;

    protected string $recht = 'auftraege';

    public Fertigungsauftrag $auftrag;

    /** Formular „Buchung nachtragen oder korrigieren“ */
    public ?int $korrekturVon = null;

    public ?int $arbeitsgangId = null;

    public ?int $werkerId = null;

    public string $taetigkeit = 'bearbeiten';

    public string $beginn = '';

    public string $ende = '';

    public string $begruendung = '';

    public ?int $zuordnungArbeitsgang = null;

    /** Formular „Auftrag bearbeiten“ */
    public bool $bearbeiten = false;

    public ?int $menge = null;

    public string $liefertermin = '';

    public string $kunde = '';

    public string $bemerkung = '';

    /** @var array<int, string> IDs der geforderten Zertifikatsarten */
    public array $zertifikate = [];

    public ?int $zuordnungWerker = null;

    public function mount(Fertigungsauftrag $auftrag): void
    {
        $this->auftrag = $auftrag;
        $this->nachtragBeginnen();
    }

    // =====================================================================
    // Arbeitsvorbereitung: freigeben, stornieren, Auftrag bearbeiten
    // =====================================================================

    /** Knopf „Freigeben“: Ab jetzt können die zugeordneten Werker die Arbeitsgänge im Terminal starten */
    public function freigeben(): void
    {
        $this->resetErrorBag();
        $this->pruefeRecht('auftrag.freigeben');
        app(Statuswechsel::class)->freigeben(auth()->user(), $this->auftrag);
        session()->flash('status', "Auftrag {$this->auftrag->auftragsnummer} ist freigegeben und erscheint im Arbeitsvorrat.");
    }

    /** Knopf „Stornieren“: nur, solange noch niemand am Auftrag gearbeitet hat (prüft Statuswechsel) */
    public function stornieren(): void
    {
        $this->resetErrorBag();
        $this->pruefeRecht('auftrag.freigeben');
        app(Statuswechsel::class)->stornieren($this->auftrag);
        session()->flash('status', "Auftrag {$this->auftrag->auftragsnummer} ist storniert.");
    }

    /** Knopf „Bearbeiten“: Formular mit den aktuellen Werten des Auftrags füllen */
    public function bearbeitenBeginnen(): void
    {
        $this->resetErrorBag();

        // Nur die Arbeitsvorbereitung, und nur vor dem Start
        $this->pruefeRecht('auftrag.anlegen');
        AuftragAendern::pruefeAenderbar($this->auftrag);

        $this->bearbeiten = true;
        $this->menge = $this->auftrag->menge;
        $this->liefertermin = $this->auftrag->liefertermin->toDateString();
        $this->kunde = $this->auftrag->kunde ?? '';
        $this->bemerkung = $this->auftrag->bemerkung ?? '';

        // Angekreuzte Zertifikate. Checkboxen arbeiten mit Text, deshalb (string).
        $this->zertifikate = [];
        foreach ($this->auftrag->zertifikate as $zertifikat) {
            $this->zertifikate[] = (string) $zertifikat->zertifikatsart_id;
        }
    }

    /** Knopf „Abbrechen“: Formular schließen, nichts speichern */
    public function bearbeitenAbbrechen(): void
    {
        $this->resetErrorBag();
        $this->bearbeiten = false;
    }

    /** Knopf „Änderungen speichern“ */
    public function aenderungSpeichern(): void
    {
        $this->resetErrorBag();
        $this->pruefeRecht('auftrag.anlegen');

        // 1. Eingaben prüfen, dieselben Regeln wie beim Anlegen
        $daten = $this->validate([
            'menge' => ['required', 'integer', 'min:1', 'max:100000'],
            // Ein schon überfälliger Termin darf stehen bleiben, nur ein neuer Termin muss in der Zukunft liegen
            'liefertermin' => ['required', 'date', ...($this->liefertermin === $this->auftrag->liefertermin->toDateString() ? [] : ['after_or_equal:today'])],
            'kunde' => ['nullable', 'string', 'max:100'],
            'bemerkung' => ['nullable', 'string', 'max:255'],
            'zertifikate' => ['array'],
            'zertifikate.*' => ['integer', 'exists:zertifikatsart,id'],
        ]);

        // 2. Ändern. Die Action prüft, ob der Auftrag noch nicht gestartet ist und die Zertifikate passen.
        app(AuftragAendern::class)($this->auftrag, [
            'menge' => (int) $daten['menge'],
            'liefertermin' => $daten['liefertermin'],
            'kunde' => $daten['kunde'],
            'bemerkung' => $daten['bemerkung'],
        ], array_values(array_map('intval', $daten['zertifikate'])));

        // 3. Formular schließen, Meldung zeigen
        $this->bearbeiten = false;
        session()->flash('status', "Auftrag {$this->auftrag->auftragsnummer} geändert. Soll-Zeiten und Checkliste sind angepasst.");
    }

    public function zuordnen(): void
    {
        $this->pruefeRecht('auftrag.zuordnen');
        $this->validate([
            'zuordnungArbeitsgang' => ['required', 'integer'],
            'zuordnungWerker' => ['required', 'integer'],
        ]);
        $arbeitsgang = $this->auftrag->arbeitsgaenge()->whereKey($this->zuordnungArbeitsgang)->firstOrFail();
        if (in_array($arbeitsgang->status, ['messen', 'erledigt'], true) || in_array($this->auftrag->status, ['storniert', 'fertig', 'nachkalkuliert'], true)) {
            $this->addError('zuordnungArbeitsgang', 'Dieser Arbeitsgang kann nicht mehr zugeordnet werden.');

            return;
        }
        Benutzer::where('rolle', 'werker')->where('aktiv', true)->findOrFail($this->zuordnungWerker);
        DB::table('arbeitsgang_zuordnung')->insertOrIgnore([
            'arbeitsgang_id' => $arbeitsgang->id, 'benutzer_id' => $this->zuordnungWerker,
        ]);
        $this->reset('zuordnungArbeitsgang', 'zuordnungWerker');
        session()->flash('status', 'Arbeitsgang zugeordnet.');
    }

    public function zuordnungEntfernen(int $arbeitsgangId, int $benutzerId): void
    {
        $this->pruefeRecht('auftrag.zuordnen');
        $arbeitsgang = $this->auftrag->arbeitsgaenge()->whereKey($arbeitsgangId)->firstOrFail();
        if (($arbeitsgang->status === 'messen' && $arbeitsgang->fertig_gemeldet_von === $benutzerId) || DB::table('zeitbuchung')->where('arbeitsgang_id', $arbeitsgang->id)->where('benutzer_id', $benutzerId)->where('gueltig', true)->whereNull('ende')->exists()
            || DB::table('unterbrechung')->where('arbeitsgang_id', $arbeitsgang->id)->where('benutzer_id', $benutzerId)->whereNull('ende')->exists()) {
            $this->addError('aktion', 'Eine laufende oder unterbrochene Arbeit kann nicht entzogen werden.');

            return;
        }
        DB::table('arbeitsgang_zuordnung')->where('arbeitsgang_id', $arbeitsgangId)->where('benutzer_id', $benutzerId)->delete();
    }

    /** Formular mit den Werten einer Buchung füllen, die korrigiert werden soll */
    public function korrekturBeginnen(int $buchungId): void
    {
        $this->pruefeRecht('buchung.korrigieren');

        $buchung = Zeitbuchung::whereIn('arbeitsgang_id', $this->auftrag->arbeitsgaenge()->pluck('id'))->findOrFail($buchungId);

        $this->resetValidation();
        $this->korrekturVon = $buchung->id;
        $this->arbeitsgangId = $buchung->arbeitsgang_id;
        $this->werkerId = $buchung->benutzer_id;
        $this->taetigkeit = $buchung->taetigkeit;
        $this->beginn = $buchung->beginn->format('Y-m-d\TH:i');
        $this->ende = $buchung->ende?->format('Y-m-d\TH:i') ?? '';
        $this->begruendung = '';
    }

    public function nachtragBeginnen(): void
    {
        $this->resetValidation();
        $this->korrekturVon = null;
        $this->arbeitsgangId = $this->auftrag->arbeitsgaenge()->value('id');
        $this->werkerId = null;
        $this->taetigkeit = 'bearbeiten';
        $this->beginn = now()->subHour()->format('Y-m-d\TH:i');
        $this->ende = now()->format('Y-m-d\TH:i');
        $this->begruendung = '';
    }

    public function buchungSpeichern(): void
    {
        $this->resetErrorBag();
        $this->pruefeRecht('buchung.korrigieren');
        $korrektur = app(Buchungskorrektur::class);

        if ($this->korrekturVon) {
            $korrektur->korrigieren(auth()->user(), $this->korrekturVon, $this->taetigkeit, $this->beginn, $this->ende, $this->begruendung);
            session()->flash('status', 'Buchung korrigiert. Die alte Buchung bleibt als ungültig sichtbar.');
        } else {
            if (! $this->auftrag->arbeitsgaenge()->whereKey($this->arbeitsgangId)->exists()) {
                $this->addError('arbeitsgangId', 'Bitte einen Arbeitsgang wählen.');

                return;
            }

            $korrektur->nachtragen(auth()->user(), (int) $this->arbeitsgangId, (int) $this->werkerId, $this->taetigkeit, $this->beginn, $this->ende, $this->begruendung);
            session()->flash('status', 'Buchung nachgetragen.');
        }

        $this->nachtragBeginnen();
    }

    public function render(): View
    {
        $this->auftrag->refresh()->load(['artikel', 'angelegtVon', 'zertifikate.zertifikatsart', 'arbeitsgaenge.arbeitsplatz']);
        $arbeitsgangIds = $this->auftrag->arbeitsgaenge->pluck('id');

        return view('livewire.auftrag-detail', [
            'zeiten' => DB::table('v_nachkalkulation_arbeitsgang')->where('fertigungsauftrag_id', $this->auftrag->id)->get()->keyBy('arbeitsgang_id'),
            'checkliste' => DB::table('v_checkliste')->where('auftragsnummer', $this->auftrag->auftragsnummer)->orderBy('ag_nummer')->orderBy('reihenfolge')->get(),
            'buchungen' => Zeitbuchung::with(['benutzer', 'erfasstVon', 'arbeitsgang'])->whereIn('arbeitsgang_id', $arbeitsgangIds)->orderByDesc('beginn')->orderByDesc('id')->get(),
            'unterbrechungen' => Unterbrechung::with(['grund', 'benutzer'])->whereIn('arbeitsgang_id', $arbeitsgangIds)->orderByDesc('beginn')->get(),
            'zuordnungen' => DB::table('arbeitsgang_zuordnung')->join('benutzer', 'benutzer.id', '=', 'arbeitsgang_zuordnung.benutzer_id')->whereIn('arbeitsgang_id', $arbeitsgangIds)->select('arbeitsgang_zuordnung.*', 'benutzer.vorname', 'benutzer.nachname')->get()->groupBy('arbeitsgang_id'),
            'notizen' => DB::table('arbeitsgang_notiz')->join('benutzer', 'benutzer.id', '=', 'arbeitsgang_notiz.benutzer_id')->join('arbeitsgang', 'arbeitsgang.id', '=', 'arbeitsgang_notiz.arbeitsgang_id')->whereIn('arbeitsgang_notiz.arbeitsgang_id', $arbeitsgangIds)->select('arbeitsgang_notiz.*', 'arbeitsgang.ag_nummer', 'benutzer.vorname', 'benutzer.nachname')->orderByDesc('erstellt_am')->get(),
            'zuordnungsWerker' => Benutzer::where('rolle', 'werker')->where('aktiv', true)->orderBy('nachname')->get(),
            'werker' => Benutzer::whereIn('rolle', ['werker', 'meister'])->where('aktiv', true)->orderBy('nachname')->get(),
            'darfKorrigieren' => $this->darf('buchung.korrigieren') && ! in_array($this->auftrag->status, ['nachkalkuliert', 'storniert'], true),
            'darfFreigeben' => $this->darf('auftrag.freigeben'),
            'darfAendern' => $this->darf('auftrag.anlegen') && AuftragAendern::istAenderbar($this->auftrag),
            'zertifikatsarten' => $this->bearbeiten ? Zertifikate::fuerArtikel($this->auftrag->artikel_id) : collect(),
        ])->layout('layouts::production', ['title' => $this->auftrag->auftragsnummer]);
    }
}
