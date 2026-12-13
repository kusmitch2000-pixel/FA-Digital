<?php

namespace App\Actions\Fertigung;

use App\Models\Fertigungsauftrag;
use App\Support\Zertifikate;
use Illuminate\Support\Facades\DB;

/**
 * Fachlicher Ablauf „Auftrag bearbeiten“.
 *
 * Aufgerufen vom Auftragsdetail (App\Livewire\AuftragDetail), Knopf „Bearbeiten“.
 * Ändern geht nur, solange noch niemand an dem Auftrag gearbeitet hat.
 *
 * Änderbar sind Menge, Liefertermin, Kunde, Bemerkung und die geforderten Zertifikate.
 * - Die Soll-Zeiten muss niemand neu rechnen: Die Sichten rechnen immer mit der aktuellen Menge.
 * - Die Checkliste passt sich an: Prüfpunkte weggefallener Zertifikate entfallen, neue kommen dazu.
 */
class AuftragAendern
{
    /**
     * @param  array{menge: int, liefertermin: string, kunde: ?string, bemerkung: ?string}  $daten
     * @param  list<int>  $zertifikatsarten  IDs der Zertifikate, die der Kunde jetzt fordert
     */
    public function __invoke(Fertigungsauftrag $auftrag, array $daten, array $zertifikatsarten): void
    {
        // Prüfen: Auftrag noch nicht gestartet, Zertifikate passen zum Artikel
        self::pruefeAenderbar($auftrag);
        $zertifikatsarten = array_values(array_unique($zertifikatsarten));
        // Nur neu geforderte Zertifikate prüfen. Schon geforderte bleiben gültig, auch wenn der Arbeitsplan inzwischen geändert wurde.
        $bisher = $auftrag->zertifikate()->pluck('zertifikatsart_id')->all();
        $neu = array_values(array_diff($zertifikatsarten, $bisher));
        Zertifikate::pruefeFuerArtikel($auftrag->artikel_id, $neu);
        $zertifikateGeaendert = $neu !== [] || array_diff($bisher, $zertifikatsarten) !== [];

        // Transaktion: alles oder nichts
        DB::transaction(function () use ($auftrag, $daten, $zertifikatsarten, $zertifikateGeaendert) {

            // 1. Kopfdaten ändern
            $auftrag->update([
                'menge' => $daten['menge'],
                'liefertermin' => $daten['liefertermin'],
                'kunde' => $daten['kunde'] ?: null,
                'bemerkung' => $daten['bemerkung'] ?: null,
            ]);

            // 2. Zertifikate: nicht mehr geforderte löschen …
            $auftrag->zertifikate()->whereNotIn('zertifikatsart_id', $zertifikatsarten)->delete();

            // … und neu geforderte hinzufügen
            $schonDa = $auftrag->zertifikate()->pluck('zertifikatsart_id')->all();
            foreach ($zertifikatsarten as $zertifikatsartId) {
                if (! in_array($zertifikatsartId, $schonDa)) {
                    $auftrag->zertifikate()->create(['zertifikatsart_id' => $zertifikatsartId]);
                }
            }

            // 3. Checkliste an die Zertifikate anpassen. Ohne Änderung bleibt die Kopie der Prüfmerkmale unverändert.
            if ($zertifikateGeaendert) {
                Checkliste::zertifikatsPunkteErneuern($auftrag);
            }
        });
    }

    /** Ändern geht nur, solange der Auftrag angelegt oder freigegeben ist und niemand daran gearbeitet hat */
    public static function istAenderbar(Fertigungsauftrag $auftrag): bool
    {
        $nochOffen = in_array($auftrag->status, ['angelegt', 'freigegeben'], true);

        return $nochOffen && ! $auftrag->istBegonnen();
    }

    /** Wie istAenderbar, meldet aber einen Fehler, statt false zurückzugeben */
    public static function pruefeAenderbar(Fertigungsauftrag $auftrag): void
    {
        if (! self::istAenderbar($auftrag)) {
            Fachfehler::melden('Ändern geht nur, solange noch niemand an dem Auftrag gearbeitet hat.');
        }
    }
}
