<?php

namespace App\Actions\Fertigung;

use App\Models\ArbeitsplanAenderung;
use App\Models\ArbeitsplanPosition;
use App\Models\Benutzer;
use Illuminate\Support\Facades\DB;

/**
 * Fachlicher Ablauf „Soll-Zeit-Vorschlag übernehmen“ (Anwendungsfall 2, Rückmeldung vom 01.10.2026).
 *
 * Die Sicht v_sollzeit_vorschlag vergleicht die Soll-Zeit mit der Ø Ist-Zeit aus abgeschlossenen
 * Aufträgen. Weicht sie mehr als 10 % ab, schlägt die Sicht einen neuen Wert vor.
 * Übernimmt die Arbeitsvorbereitung den Vorschlag, läuft dieselbe Änderung wie beim Bearbeiten
 * von Hand (ArbeitsgangAendern), nur mit automatischer Begründung.
 */
class SollzeitUebernehmen
{
    /** @param  'ruestzeit'|'stueckzeit'|string  $feld  welche Zeit übernommen wird */
    public function __invoke(Benutzer $von, int $positionId, string $feld): ArbeitsplanAenderung
    {
        if (! in_array($feld, ['ruestzeit', 'stueckzeit'], true)) {
            Fachfehler::melden('Unbekanntes Feld.');
        }

        // 1. Vorschlag aus der Sicht lesen
        $vorschlag = DB::table('v_sollzeit_vorschlag')->where('arbeitsplan_position_id', $positionId)->first();
        if ($vorschlag === null) {
            Fachfehler::melden('Für diesen Arbeitsgang gibt es keinen Vorschlag mehr.');
        }

        $vorgeschlagen = $feld === 'ruestzeit' ? $vorschlag->vorschlag_ruestzeit_min : $vorschlag->vorschlag_stueckzeit_min;
        if ($vorgeschlagen === null) {
            Fachfehler::melden('Für diesen Arbeitsgang gibt es keinen Vorschlag mehr.');
        }

        // 2. Neue Zeiten: die vorgeschlagene übernehmen, die andere bleibt, wie sie ist
        $position = ArbeitsplanPosition::findOrFail($positionId);
        $ruestzeit = $feld === 'ruestzeit' ? (float) $vorgeschlagen : (float) $position->ruestzeit_min;
        $stueckzeit = $feld === 'stueckzeit' ? (float) $vorgeschlagen : (float) $position->stueckzeit_min;

        // 3. Begründung für die Historie, z. B. „Ø Ist-Rüstzeit aus 2 abgeschlossenen Aufträgen“
        $zeit = $feld === 'ruestzeit' ? 'Rüstzeit' : 'Stückzeit';
        $auftraege = $vorschlag->anzahl_auftraege == 1 ? 'Auftrag' : 'Aufträgen';
        $begruendung = "Ø Ist-{$zeit} aus {$vorschlag->anzahl_auftraege} abgeschlossenen {$auftraege}";

        // 4. Ändern wie von Hand. Es ändert sich genau eine Zeit, also gibt es genau einen Eintrag.
        $aenderungen = app(ArbeitsgangAendern::class)($von, $positionId, $ruestzeit, $stueckzeit, $begruendung);

        return $aenderungen[0];
    }
}
