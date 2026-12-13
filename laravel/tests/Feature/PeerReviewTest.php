<?php

namespace Tests\Feature;

use App\Actions\Fertigung\AuftragAendern;
use App\Actions\Fertigung\AuftragAnlegen;
use App\Actions\Fertigung\Buchungskorrektur;
use App\Livewire\Arbeitsplaene;
use App\Livewire\Arbeitsplaetze;
use App\Livewire\Auftraege;
use App\Livewire\AuftragDetail;
use App\Livewire\Benutzerverwaltung;
use App\Livewire\Zertifikatsvorlagen;
use App\Models\Arbeitsplatz;
use App\Models\Artikel;
use App\Models\AuftragZertifikat;
use App\Models\Benutzer;
use App\Models\Fertigungsauftrag;
use App\Models\Zeitbuchung;
use App\Support\Zertifikate;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Livewire\Features\SupportLockedProperties\CannotUpdateLockedPropertyException;
use Livewire\Livewire;
use Tests\TestCase;

/** Fehler aus dem Code-Review der anderen Gruppe vom 09.12.2026. Je Befund ein Test. */
class PeerReviewTest extends TestCase
{
    use RefreshDatabase;

    private function wanne(array $zertifikate = []): Fertigungsauftrag
    {
        return app(AuftragAnlegen::class)($this->benutzer('1001'), [
            'artikel_id' => Artikel::where('artikelnummer', 'V-420')->value('id'), 'menge' => 5,
            'liefertermin' => now()->addWeek()->toDateString(), 'kunde' => null, 'bemerkung' => null,
        ], $zertifikate);
    }

    private function erwarteFachfehler(callable $aktion): void
    {
        try {
            $aktion();
            $this->fail('Die Aktion hätte abgelehnt werden müssen.');
        } catch (ValidationException) {
            $this->addToAssertionCount(1);
        }
    }

    public function test_neuer_artikel_ohne_auswahl_und_mit_apostroph(): void
    {
        $this->alsBenutzer('1001');

        // Befund 1: Das Formular steht auch da, wenn kein Artikel gewählt ist
        $this->get('/artikel?artikel=GIBTSNICHT')->assertOk()->assertSee('Neuer Artikel');

        // Befund 15: Ein Apostroph in der Artikelnummer landet nicht als JavaScript im Knopf
        Livewire::test(Arbeitsplaene::class)
            ->set('artikelnummer', "A'1")->set('bezeichnung', 'Testteil')->call('artikelAnlegen')
            ->assertHasNoErrors()
            ->assertDontSeeHtml("auswaehlen('A&#039;1')")
            ->assertSeeHtml("auswaehlen('A\\u00271')");
    }

    public function test_nachtrag_und_korrektur_lehnen_falsche_eingaben_ab(): void
    {
        $meister = $this->benutzer('1002');
        $korrektur = app(Buchungskorrektur::class);
        $alt = Zeitbuchung::where('gueltig', true)->whereNotNull('ende')
            ->whereHas('arbeitsgang.auftrag', fn ($auftrag) => $auftrag->whereNotIn('status', ['nachkalkuliert', 'storniert']))
            ->firstOrFail();
        $von = $alt->beginn->format('Y-m-d\TH:i');
        $bis = $alt->ende->format('Y-m-d\TH:i');

        // Befund 10: dieselbe Zeit zählt nicht doppelt
        $this->erwarteFachfehler(fn () => $korrektur->nachtragen($meister, $alt->arbeitsgang_id, $alt->benutzer_id, 'bearbeiten', $von, $bis, 'Test'));

        // Befund 17: leeres Ende ist nicht „jetzt“
        $this->erwarteFachfehler(fn () => $korrektur->nachtragen($meister, $alt->arbeitsgang_id, $alt->benutzer_id, 'bearbeiten', '2020-01-06T08:00', '', 'Test'));

        // Befund 28: nur Werker und Meister können gebucht werden (hier: Controlling)
        $this->erwarteFachfehler(fn () => $korrektur->nachtragen($meister, $alt->arbeitsgang_id, Benutzer::where('rolle', 'controlling')->value('id'), 'bearbeiten', '2020-01-06T08:00', '2020-01-06T09:00', 'Test'));

        // Eine freie Zeit geht weiter, und die eigene Buchung lässt sich mit denselben Zeiten korrigieren
        $korrektur->nachtragen($meister, $alt->arbeitsgang_id, $alt->benutzer_id, 'bearbeiten', '2020-01-06T08:00', '2020-01-06T09:00', 'Test');
        $neu = $korrektur->korrigieren($meister, $alt->id, 'ruesten', $von, $bis, 'Test');
        $this->assertSame('korrektur', $neu->quelle);
        $this->assertFalse((bool) $alt->fresh()->gueltig);
    }

    public function test_auftrag_aendern_laesst_die_checkliste_stehen(): void
    {
        $dp = DB::table('zertifikatsart')->where('kuerzel', 'DP')->value('id');
        $auftrag = $this->wanne([$dp]);
        $punkte = fn () => DB::table('pruefpunkt')->join('arbeitsgang', 'arbeitsgang.id', '=', 'pruefpunkt.arbeitsgang_id')
            ->where('fertigungsauftrag_id', $auftrag->id)->orderBy('pruefpunkt.id')->pluck('pruefpunkt.id')->all();
        $vorher = $punkte();
        $daten = ['menge' => 7, 'liefertermin' => $auftrag->liefertermin->toDateString(), 'kunde' => null, 'bemerkung' => null];

        // Befund 6: Nur die Menge geändert, die Prüfpunkte bleiben dieselben
        app(AuftragAendern::class)($auftrag, $daten, [$dp]);
        $this->assertSame($vorher, $punkte());

        // Zertifikat abgewählt: Seine Prüfpunkte fallen weg
        app(AuftragAendern::class)($auftrag, $daten, []);
        $this->assertLessThan(count($vorher), count($punkte()));

        // Befund 27: Ein überfälliger Termin darf beim Ändern stehen bleiben, ein neuer Termin in der Vergangenheit nicht
        $auftrag->update(['liefertermin' => now()->subDays(3)->toDateString()]);
        $this->alsBenutzer('1001');
        Livewire::test(AuftragDetail::class, ['auftrag' => $auftrag->fresh()])
            ->call('bearbeitenBeginnen')->set('menge', 9)->call('aenderungSpeichern')->assertHasNoErrors()
            ->assertSee('geändert')   // Befund 5: Die Erfolgsmeldung steht in der Seite
            ->call('bearbeitenBeginnen')->set('liefertermin', now()->subDay()->toDateString())->call('aenderungSpeichern')->assertHasErrors('liefertermin');
    }

    public function test_stammdaten_sind_geschuetzt(): void
    {
        $this->alsBenutzer('1001');

        // Befund 8: Ein Arbeitsplatz aus einem Arbeitsplan lässt sich nicht deaktivieren
        $platz = Arbeitsplatz::where('nummer', 'AP-10')->firstOrFail();
        Livewire::test(Arbeitsplaetze::class)->call('bearbeiten', $platz->id)->set('aktiv', false)->call('speichern')->assertHasErrors('aktiv');
        $this->assertTrue((bool) $platz->fresh()->aktiv);

        // Befund 23: % im Suchtext ist ein Zeichen, kein Platzhalter
        Livewire::test(Auftraege::class)->set('suche', '%')->assertViewHas('auftraege', fn ($auftraege) => $auftraege->isEmpty());

        // Befund 16: Der Browser kann die ID im Formular nicht auf ein DIN-Zertifikat umbiegen
        $this->expectException(CannotUpdateLockedPropertyException::class);
        Livewire::test(Zertifikatsvorlagen::class)->set('bearbeitetId', DB::table('zertifikatsart')->where('kuerzel', '3.1')->value('id'));
    }

    /** Testbericht, Anwendungsfall 12: Name, E-Mail, Personalnummer und Rolle lassen sich ändern */
    public function test_admin_aendert_einen_benutzer(): void
    {
        $admin = Benutzer::where('rolle', 'admin')->firstOrFail();
        $this->actingAs($admin);
        $werker = Benutzer::where('rolle', 'werker')->firstOrFail();

        Livewire::test(Benutzerverwaltung::class)
            ->call('bearbeiten', $werker->id)->assertSet('email', $werker->email)
            ->set('nachname', 'Neumann')->set('rolle', 'meister')->call('speichern')->assertHasNoErrors()->assertSee('gespeichert')
            // Eine E-Mail, die schon ein anderer hat, wird abgelehnt
            ->call('bearbeiten', $werker->id)->set('email', $admin->email)->call('speichern')->assertHasErrors('email')
            // Die eigene Rolle bleibt, sonst sperrt sich der Admin aus
            ->call('bearbeiten', $admin->id)->set('rolle', 'werker')->call('speichern')->assertHasErrors('rolle');

        $this->assertSame(['Neumann', 'meister'], [$werker->fresh()->nachname, $werker->fresh()->rolle]);
        $this->assertSame('admin', $admin->fresh()->rolle);
    }

    public function test_werkszeugnis_und_csv(): void
    {
        $this->alsBenutzer('1002');

        // Befund 13: Nur 2.1, 2.2 und 3.1 tragen den Zusatz „nach DIN EN 10204“
        foreach (AuftragZertifikat::with('zertifikatsart')->get() as $zertifikat) {
            $seite = $this->get(route('zertifikat.druck', $zertifikat))->assertOk();
            Zertifikate::istNorm($zertifikat->zertifikatsart) ? $seite->assertSee('nach DIN EN 10204') : $seite->assertDontSee('nach DIN EN 10204');
        }

        // Befund 24: Text, der wie eine Formel beginnt, bekommt im CSV ein Hochkomma. Negative Zahlen bleiben Zahlen.
        Fertigungsauftrag::where('auftragsnummer', 'FA-1001')->firstOrFail()->artikel->update(['bezeichnung' => '=1+1']);
        $csv = $this->get('/auswertung/auftraege.csv')->assertOk()->getContent();
        $this->assertStringContainsString(";'=1+1;", $csv);
        $this->assertStringNotContainsString(";'-", $csv);
    }
}
