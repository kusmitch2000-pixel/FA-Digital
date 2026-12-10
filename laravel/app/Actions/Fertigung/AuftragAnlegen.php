<?php

namespace App\Actions\Fertigung;

use App\Models\ArbeitsplanPosition;
use App\Models\Benutzer;
use App\Models\Fertigungsauftrag;
use App\Support\Zertifikate;
use Illuminate\Support\Facades\DB;

/**
 * Fachlicher Ablauf „Fertigungsauftrag anlegen“ (Anwendungsfall 4).
 *
 * Aufgerufen von der Seite „Auftrag anlegen“ (App\Livewire\AuftragAnlegen).
 * Entspricht Ablauf 1 in datenbank/05_beispielablaeufe.sql.
 *
 * Was beim Anlegen passiert:
 * 1. Auftrag mit der nächsten freien Nummer speichern, z. B. FA-1007
 * 2. Die Zertifikate speichern, die der Kunde fordert
 * 3. Arbeitsgänge aus dem Arbeitsplan des Artikels kopieren (mit Soll-Zeiten und Stundensatz)
 * 4. Checkliste für den Werker aus den Prüfmerkmalen kopieren
 */
class AuftragAnlegen
{
    /**
     * @param  Benutzer  $von  wer den Auftrag anlegt (steht später im Auftrag)
     * @param  array{artikel_id: int, menge: int, liefertermin: string, kunde: ?string, bemerkung: ?string}  $daten
     * @param  list<int>  $zertifikatsarten  IDs der Zertifikate, die der Kunde fordert
     * @param  bool  $freigeben  true = sofort freigeben, die Werker können gleich anfangen
     */
    public function __invoke(Benutzer $von, array $daten, array $zertifikatsarten = [], bool $freigeben = false): Fertigungsauftrag
    {
        // Prüfen: Ohne Arbeitsplan gäbe es keine Arbeitsgänge
        if (! ArbeitsplanPosition::where('artikel_id', $daten['artikel_id'])->exists()) {
            Fachfehler::melden('Für diesen Artikel gibt es noch keinen Arbeitsplan.', 'artikelId');
        }

        // Prüfen: Nur Zertifikate, die für diesen Artikel gelten
        Zertifikate::pruefeFuerArtikel($daten['artikel_id'], $zertifikatsarten);

        // Transaktion: Entweder wird alles gespeichert oder gar nichts.
        // Geht mittendrin etwas schief, bleibt kein halber Auftrag in der Datenbank.
        return DB::transaction(function () use ($von, $daten, $zertifikatsarten, $freigeben) {

            // 1. Auftrag speichern
            $auftrag = Fertigungsauftrag::create([
                'auftragsnummer' => $this->naechsteNummer(),
                'artikel_id' => $daten['artikel_id'],
                'menge' => $daten['menge'],
                'kunde' => $daten['kunde'] ?: null,
                'liefertermin' => $daten['liefertermin'],
                'bemerkung' => $daten['bemerkung'] ?: null,
                'status' => $freigeben ? 'freigegeben' : 'angelegt',
                'angelegt_von' => $von->id,
                'freigegeben_von' => $freigeben ? $von->id : null,
                'freigegeben_am' => $freigeben ? now() : null,
            ]);

            // 2. Geforderte Zertifikate speichern (Tabelle auftrag_zertifikat)
            foreach (array_unique($zertifikatsarten) as $zertifikatsartId) {
                $auftrag->zertifikate()->create(['zertifikatsart_id' => $zertifikatsartId]);
            }

            // 3. Arbeitsgänge = Kopie des Arbeitsplans. Soll-Zeiten und Stundensatz bleiben für
            //    diesen Auftrag fest, auch wenn sich der Arbeitsplan später ändert.
            DB::insert('
                INSERT INTO arbeitsgang (fertigungsauftrag_id, arbeitsplan_position_id, ag_nummer, bezeichnung, arbeitsplatz_id,
                                         soll_ruestzeit_min, soll_stueckzeit_min, stundensatz)
                SELECT ?, pos.id, pos.ag_nummer, pos.bezeichnung, pos.arbeitsplatz_id, pos.ruestzeit_min, pos.stueckzeit_min, ap.stundensatz
                FROM arbeitsplan_position pos
                JOIN arbeitsplatz ap ON ap.id = pos.arbeitsplatz_id
                WHERE pos.artikel_id = ?', [$auftrag->id, $auftrag->artikel_id]);

            // 4. Checkliste für den Werker
            Checkliste::anlegen($auftrag);

            return $auftrag;
        });
    }

    /**
     * Nächste freie Auftragsnummer: höchste vorhandene Nummer + 1, z. B. FA-1006 → FA-1007.
     * lockForUpdate sperrt die Zeilen kurz, damit zwei gleichzeitige Anlagen nicht dieselbe Nummer bekommen.
     */
    private function naechsteNummer(): string
    {
        // SUBSTRING(auftragsnummer, 4) schneidet „FA-“ ab, aus „FA-1006“ wird 1006
        $hoechste = DB::table('fertigungsauftrag')
            ->lockForUpdate()
            ->selectRaw('MAX(CAST(SUBSTRING(auftragsnummer, 4) AS UNSIGNED)) AS nummer')
            ->value('nummer');

        // %04d = mindestens vierstellig, z. B. FA-1007
        return sprintf('FA-%04d', ((int) $hoechste) + 1);
    }
}
