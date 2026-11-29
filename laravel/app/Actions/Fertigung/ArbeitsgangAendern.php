<?php

namespace App\Actions\Fertigung;

use App\Models\ArbeitsplanAenderung;
use App\Models\ArbeitsplanPosition;
use App\Models\Benutzer;
use Illuminate\Support\Facades\DB;

/**
 * Fachlicher Ablauf „Soll-Zeit eines Arbeitsgangs ändern“.
 *
 * Aufgerufen von „Artikel & Arbeitspläne“:
 * - Knopf „Bearbeiten“: Die Arbeitsvorbereitung trägt neue Zeiten und eine Begründung ein.
 * - Knopf „übernehmen“ bei einem Vorschlag: über SollzeitUebernehmen, die Begründung entsteht automatisch.
 *
 * Jede geänderte Zeit landet mit altem Wert, neuem Wert, Begründung und Person in der Tabelle
 * arbeitsplan_aenderung (Historie). Bestehende Aufträge behalten ihre kopierte Soll-Zeit,
 * nur neue Aufträge rechnen mit dem neuen Wert.
 */
class ArbeitsgangAendern
{
    /**
     * @return list<ArbeitsplanAenderung> ein Historien-Eintrag je geänderter Zeit (Rüstzeit und/oder Stückzeit)
     */
    public function __invoke(Benutzer $von, int $positionId, float $ruestzeit, float $stueckzeit, string $begruendung): array
    {
        // Prüfen: Ohne Begründung keine Änderung
        $begruendung = trim($begruendung);
        if ($begruendung === '') {
            Fachfehler::melden('Bitte begründen, warum sich die Soll-Zeit ändert.', 'aenderungBegruendung');
        }

        // Transaktion: Historie und neuer Wert werden zusammen gespeichert oder gar nicht
        return DB::transaction(function () use ($von, $positionId, $ruestzeit, $stueckzeit, $begruendung) {
            // lockForUpdate: Niemand anderes ändert diesen Arbeitsgang gleichzeitig
            $position = ArbeitsplanPosition::lockForUpdate()->findOrFail($positionId);
            $ruestzeit = round($ruestzeit, 2);
            $stueckzeit = round($stueckzeit, 2);
            $aenderungen = [];

            // 1. Rüstzeit geändert? Dann in die Historie
            if ($this->istAnders((float) $position->ruestzeit_min, $ruestzeit)) {
                $aenderungen[] = $this->historie($von, $position, 'ruestzeit', (float) $position->ruestzeit_min, $ruestzeit, $begruendung);
            }

            // 2. Stückzeit geändert? Dann in die Historie
            if ($this->istAnders((float) $position->stueckzeit_min, $stueckzeit)) {
                $aenderungen[] = $this->historie($von, $position, 'stueckzeit', (float) $position->stueckzeit_min, $stueckzeit, $begruendung);
            }

            // Nichts geändert: auch nichts speichern
            if ($aenderungen === []) {
                Fachfehler::melden('Rüst- und Stückzeit sind unverändert. Es wurde nichts gespeichert.');
            }

            // 3. Neue Werte im Arbeitsplan speichern
            $position->update(['ruestzeit_min' => $ruestzeit, 'stueckzeit_min' => $stueckzeit]);

            return $aenderungen;
        });
    }

    /** Zwei Zeiten gelten als gleich, wenn sie sich erst ab der dritten Nachkommastelle unterscheiden */
    private function istAnders(float $alt, float $neu): bool
    {
        return abs($alt - $neu) >= 0.005;
    }

    /** Ein Eintrag in der Historie (Tabelle arbeitsplan_aenderung) */
    private function historie(Benutzer $von, ArbeitsplanPosition $position, string $feld, float $alt, float $neu, string $begruendung): ArbeitsplanAenderung
    {
        return ArbeitsplanAenderung::create([
            'arbeitsplan_position_id' => $position->id,
            'feld' => $feld,
            'alter_wert' => $alt,
            'neuer_wert' => $neu,
            'begruendung' => $begruendung,
            'geaendert_von' => $von->id,
            'geaendert_am' => now(),
        ]);
    }
}
