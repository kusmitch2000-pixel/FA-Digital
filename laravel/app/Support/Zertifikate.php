<?php

namespace App\Support;

use App\Actions\Fertigung\Fachfehler;
use App\Models\Zertifikatsart;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;

/**
 * Regel „Für welche Artikel gilt ein Zertifikat?“
 *
 * Das steht nicht in einer eigenen Tabelle, sondern ergibt sich aus den Prüfmerkmalen im Arbeitsplan:
 * - Ein Zertifikat MIT Prüfmerkmalen gilt nur für die Artikel, in deren Arbeitsplan diese Merkmale stehen.
 *   Beispiel: Das Dichtheitsprotokoll (DP) hat nur bei der Späneschutzwanne V-420 ein Prüfmerkmal.
 * - Ein Zertifikat OHNE Prüfmerkmale gilt für alle Artikel.
 *   Beispiel: Werksbescheinigung 2.1, sie bestätigt nur die Lieferung.
 *
 * So musste das Datenmodell für die Zertifikatsvorlagen nicht geändert werden.
 */
class Zertifikate
{
    /** Kürzel der Zertifikate nach DIN EN 10204. Sie sind fest vorgegeben, alle anderen legt die Arbeitsvorbereitung an. */
    public const NORM = ['2.1', '2.2', '3.1'];

    /** @return Collection<int, Zertifikatsart> Zertifikate, die ein Kunde für diesen Artikel fordern kann */
    public static function fuerArtikel(?int $artikelId): Collection
    {
        // Liste A: alle Zertifikate, die überhaupt Prüfmerkmale haben
        $mitMerkmalen = DB::table('pruefmerkmal')
            ->whereNotNull('zertifikatsart_id')
            ->distinct()
            ->pluck('zertifikatsart_id');

        // Liste B: die Zertifikate, die Prüfmerkmale im Arbeitsplan DIESES Artikels haben
        $mitMerkmalenBeimArtikel = DB::table('pruefmerkmal')
            ->join('arbeitsplan_position', 'arbeitsplan_position.id', '=', 'pruefmerkmal.arbeitsplan_position_id')
            ->where('arbeitsplan_position.artikel_id', $artikelId ?? 0)
            ->whereNotNull('pruefmerkmal.zertifikatsart_id')
            ->distinct()
            ->pluck('pruefmerkmal.zertifikatsart_id');

        // Ergebnis: Zertifikate ohne Prüfmerkmale (nicht in A) und die passenden aus B
        return Zertifikatsart::whereNotIn('id', $mitMerkmalen)
            ->orWhereIn('id', $mitMerkmalenBeimArtikel)
            ->orderBy('kuerzel')
            ->get();
    }

    /**
     * Meldet einen Fehler, wenn eines der Zertifikate nicht für den Artikel gilt.
     * Die Oberfläche bietet unpassende Zertifikate gar nicht erst an. Diese Prüfung
     * auf dem Server greift trotzdem, falls jemand die Anfrage im Browser verändert.
     *
     * @param  list<int>  $zertifikatsarten
     */
    public static function pruefeFuerArtikel(int $artikelId, array $zertifikatsarten): void
    {
        $erlaubt = self::fuerArtikel($artikelId)->pluck('id')->all();

        foreach ($zertifikatsarten as $id) {
            if (! in_array($id, $erlaubt)) {
                Fachfehler::melden('Mindestens ein Zertifikat gilt nicht für diesen Artikel.', 'zertifikate');
            }
        }
    }

    /** Ist das ein Zertifikat nach DIN EN 10204? Die lassen sich nicht ändern oder löschen. */
    public static function istNorm(Zertifikatsart $zertifikat): bool
    {
        return in_array($zertifikat->kuerzel, self::NORM, true);
    }
}
