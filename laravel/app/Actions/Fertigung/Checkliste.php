<?php

namespace App\Actions\Fertigung;

use App\Models\Fertigungsauftrag;
use Illuminate\Support\Facades\DB;

/**
 * Checkliste eines Auftrags: die Prüfpunkte, die der Werker an den Arbeitsgängen abarbeitet.
 *
 * Die Prüfpunkte sind eine Kopie der Prüfmerkmale aus dem Arbeitsplan („bewusste Kopie“).
 * Ändert die Arbeitsvorbereitung später ein Prüfmerkmal, bleibt die Checkliste eines
 * bestehenden Auftrags unverändert.
 *
 * Welche Prüfmerkmale in die Checkliste kommen:
 * - Prüfmerkmale ohne Zertifikat prüft der Werker immer.
 * - Prüfmerkmale mit Zertifikat nur, wenn der Kunde dieses Zertifikat fordert.
 *
 * Genutzt von AuftragAnlegen (neue Checkliste) und AuftragAendern (Zertifikate geändert).
 */
class Checkliste
{
    /** Alle Prüfpunkte anlegen: die „immer“-Prüfmerkmale und die der geforderten Zertifikate */
    public static function anlegen(Fertigungsauftrag $auftrag): void
    {
        self::kopieren($auftrag, nurZertifikate: false);
    }

    /**
     * Nur die Prüfpunkte der Zertifikate neu aufbauen, z. B. nachdem ein Zertifikat
     * dazugekommen oder weggefallen ist. Die „immer“-Prüfpunkte bleiben stehen.
     */
    public static function zertifikatsPunkteErneuern(Fertigungsauftrag $auftrag): void
    {
        // 1. Alle Prüfpunkte löschen, deren Prüfmerkmal zu einem Zertifikat gehört
        DB::table('pruefpunkt')
            ->join('arbeitsgang', 'arbeitsgang.id', '=', 'pruefpunkt.arbeitsgang_id')
            ->join('pruefmerkmal', 'pruefmerkmal.id', '=', 'pruefpunkt.pruefmerkmal_id')
            ->where('arbeitsgang.fertigungsauftrag_id', $auftrag->id)
            ->whereNotNull('pruefmerkmal.zertifikatsart_id')
            ->delete();

        // 2. Die Prüfpunkte der jetzt geforderten Zertifikate neu kopieren
        self::kopieren($auftrag, nurZertifikate: true);
    }

    /**
     * Kopiert Prüfmerkmale aus dem Arbeitsplan in die Tabelle pruefpunkt.
     * Ein einziger SQL-Befehl: INSERT … SELECT liest und schreibt in einem Schritt.
     */
    private static function kopieren(Fertigungsauftrag $auftrag, bool $nurZertifikate): void
    {
        // Zertifikate, die der Kunde für diesen Auftrag fordert (Tabelle auftrag_zertifikat)
        $gefordert = 'pm.zertifikatsart_id IN (SELECT zertifikatsart_id FROM auftrag_zertifikat WHERE fertigungsauftrag_id = ?)';

        // Welche Prüfmerkmale kopiert werden (siehe Erklärung oben)
        $bedingung = $nurZertifikate
            ? $gefordert
            : "(pm.zertifikatsart_id IS NULL OR $gefordert)";

        DB::insert("
            INSERT INTO pruefpunkt (arbeitsgang_id, pruefmerkmal_id, reihenfolge, bezeichnung, art, sollwert, untere_grenze, obere_grenze, einheit)
            SELECT ag.id, pm.id, pm.reihenfolge, pm.bezeichnung, pm.art, pm.sollwert, pm.untere_grenze, pm.obere_grenze, pm.einheit
            FROM arbeitsgang ag
            JOIN pruefmerkmal pm ON pm.arbeitsplan_position_id = ag.arbeitsplan_position_id
            WHERE ag.fertigungsauftrag_id = ?
              AND $bedingung",
            [$auftrag->id, $auftrag->id]);
    }
}
