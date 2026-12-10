<?php

namespace Tests\Feature;

use App\Livewire\Arbeitsplaene;
use App\Livewire\Arbeitsplaetze;
use App\Livewire\Benutzerverwaltung;
use App\Models\Arbeitsplatz;
use App\Models\Benutzer;
use App\Support\SqlSkript;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Livewire\Livewire;
use Tests\TestCase;

class ProjektregressionTest extends TestCase
{
    use RefreshDatabase;

    public function test_benutzer_anlegen_sperren_entsperren_und_passwort_wechseln(): void
    {
        $admin = $this->alsBenutzer('1000');
        $passwort = Str::random(24);
        $seite = Livewire::test(Benutzerverwaltung::class);
        $seite->call('anlegen')->assertHasErrors(['personalnummer', 'email', 'passwort'])
            ->set('personalnummer', 'QA900')->set('vorname', 'Prüf')->set('nachname', 'Konto')
            ->set('email', 'qa@example.invalid')->set('passwort', $passwort)->call('anlegen')->assertHasNoErrors();
        $konto = Benutzer::where('personalnummer', 'QA900')->firstOrFail();
        $this->assertTrue(Hash::check($passwort, $konto->passwort_hash));
        $seite->call('aktivUmschalten', $konto->id);
        $this->assertFalse($konto->fresh()->aktiv);
        $seite->call('aktivUmschalten', $konto->id);
        $this->assertTrue($konto->fresh()->aktiv);
        $neu = Str::random(25);
        $seite->set('passwortFuer', $konto->id)->set('neuesPasswort', $neu)->call('passwortSetzen')->assertHasNoErrors();
        $this->assertTrue(Hash::check($neu, $konto->fresh()->passwort_hash));
        $seite->call('aktivUmschalten', $admin->id)->assertHasErrors('aktion');
    }

    public function test_arbeitsplatz_und_artikel_mit_arbeitsgang_pflegen(): void
    {
        $this->alsBenutzer('1001');
        $seite = Livewire::test(Arbeitsplaetze::class)->call('bearbeiten', null)
            ->set('nummer', 'QA-1')->set('bezeichnung', 'Prüfstand')->set('kostenstelle', 'QA')
            ->set('stundensatz', -1)->call('speichern')->assertHasErrors('stundensatz')
            ->set('stundensatz', 42.50)->call('speichern')->assertHasNoErrors();
        $platz = Arbeitsplatz::where('nummer', 'QA-1')->firstOrFail();
        $seite->call('bearbeiten', $platz->id)->set('stundensatz', 43.25)->call('speichern')->assertHasNoErrors();
        $this->assertEquals('43.25', $platz->fresh()->stundensatz);
        $plan = Livewire::test(Arbeitsplaene::class)->set('artikelnummer', 'QA-1')->set('bezeichnung', 'Prüfteil')->call('artikelAnlegen')->assertHasNoErrors();
        $plan->set('agNummer', 10)->set('agBezeichnung', 'Prüfen')->set('arbeitsplatzId', $platz->id)->set('ruestzeit', 5)->set('stueckzeit', 2)
            ->call('positionHinzufuegen')->assertHasNoErrors();
        $id = DB::table('arbeitsplan_position')->where('arbeitsplatz_id', $platz->id)->sole()->id;
        $plan->call('positionEntfernen', $id)->assertHasNoErrors();
        $this->assertDatabaseMissing('arbeitsplan_position', ['id' => $id]);
    }

    public function test_export_arbeitsplaetze_und_fehlende_datensaetze(): void
    {
        $this->alsBenutzer('1000');
        $antwort = $this->get('/auswertung/arbeitsplaetze.csv')->assertOk()->assertDownload();
        $this->assertStringContainsString('Arbeitsplatz-Nr.;Arbeitsplatz;', $antwort->getContent());
        $this->assertMatchesRegularExpression('/AP-\d+;/', $antwort->getContent());
        $this->get('/auftraege/QA-FEHLT')->assertNotFound();
        $this->get('/zertifikate/9999999')->assertNotFound();
    }

    public function test_admin_befehl_und_kurzes_passwort(): void
    {
        $ablauf = fn () => $this->artisan('fa:admin', ['email' => 'qa@example.invalid'])
            ->expectsQuestion('Vorname', 'Test')->expectsQuestion('Nachname', 'Konto')->expectsQuestion('Personalnummer', 'QA900');
        $ablauf()->expectsQuestion('Passwort (mindestens 12 Zeichen)', 'kurz')->assertExitCode(1)->run();
        $this->assertDatabaseMissing('benutzer', ['email' => 'qa@example.invalid']);
        $ablauf()->expectsQuestion('Passwort (mindestens 12 Zeichen)', Str::random(24))->assertSuccessful()->run();
        $this->assertDatabaseHas('benutzer', ['personalnummer' => 'QA900', 'rolle' => 'admin', 'aktiv' => 1]);
        $this->artisan('inspire')->assertSuccessful();
    }

    public function test_anzeige_grenzwerte_und_fehlender_sql_pfad(): void
    {
        $this->assertSame('–', euro(null));
        $this->assertSame('1.234,50 €', euro(1234.5));
        $this->assertSame('2,5 min', minuten(2.5));
        $this->assertSame('+5,0 %', prozent(5));
        $this->assertSame('01.10.2026', datum('2026-10-01'));
        $this->assertSame('in Arbeit', status_text('in_arbeit'));
        $this->assertSame('in-arbeit', status_klasse('in_arbeit'));
        $this->expectException(\RuntimeException::class);
        SqlSkript::inhalt('qa-fehlt.sql');
    }

    public function test_anmeldebegrenzung_handhabt_sechsten_versuch(): void
    {
        $daten = ['email' => 'qa-rate@example.invalid', 'password' => Str::random(24)];
        for ($i = 0; $i < 5; $i++) {
            $this->post('/login', $daten)->assertSessionHasErrors('email');
        }
        $this->postJson('/login', $daten)->assertTooManyRequests();
        $this->assertGuest();
    }
}
