<?php

namespace Tests\Feature;

use App\Livewire\AuftragAnlegen;
use App\Livewire\AuftragDetail;
use App\Models\Benutzer;
use App\Models\Fertigungsauftrag;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Livewire\Livewire;
use Tests\TestCase;

class OrderBoundaryTest extends TestCase
{
    use RefreshDatabase;

    public function test_order_quantity_ceiling_applies_to_creation_and_editing(): void
    {
        $this->alsBenutzer('1001');
        $count = Fertigungsauftrag::count();
        $create = Livewire::test(AuftragAnlegen::class)->set('liefertermin', now()->toDateString());
        $create->set('menge', 100001)->call('speichern')->assertHasErrors(['menge' => 'max']);
        $this->assertSame($count, Fertigungsauftrag::count());
        $create->set('menge', 100000)->call('speichern')->assertHasNoErrors();

        $order = Fertigungsauftrag::orderByDesc('id')->firstOrFail();
        $edit = Livewire::test(AuftragDetail::class, ['auftrag' => $order])->call('bearbeitenBeginnen');
        $edit->set('menge', 100001)->call('aenderungSpeichern')->assertHasErrors(['menge' => 'max']);
        $this->assertEquals(100000, $order->fresh()->menge);
        $edit->set('menge', 1)->call('aenderungSpeichern')->assertHasNoErrors();
        $this->assertEquals(1, $order->fresh()->menge);
    }

    public function test_assignment_can_be_removed_before_work_starts(): void
    {
        $this->alsBenutzer('1001');
        $order = Fertigungsauftrag::where('auftragsnummer', 'FA-1006')->firstOrFail();
        $step = $order->arbeitsgaenge()->orderBy('ag_nummer')->firstOrFail();
        $worker = Benutzer::where('rolle', 'werker')->where('aktiv', true)->firstOrFail();
        $assignment = ['arbeitsgang_id' => $step->id, 'benutzer_id' => $worker->id];
        $page = Livewire::test(AuftragDetail::class, ['auftrag' => $order]);
        foreach ([1, 2] as $attempt) {
            $page->set('zuordnungArbeitsgang', $step->id)->set('zuordnungWerker', $worker->id)
                ->call('zuordnen')->assertHasNoErrors();
        }
        $this->assertSame(1, DB::table('arbeitsgang_zuordnung')->where($assignment)->count());
        $page->call('zuordnungEntfernen', $step->id, $worker->id)->assertHasNoErrors();
        $this->assertDatabaseMissing('arbeitsgang_zuordnung', $assignment);
    }
}
