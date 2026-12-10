<?php

namespace App\Models;

use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * Historie der Soll-Zeiten: ein Eintrag je geänderter Rüst- oder Stückzeit,
 * mit altem und neuem Wert, Begründung, Person und Zeitpunkt (Tabelle arbeitsplan_aenderung).
 *
 * @property int $id
 * @property int $arbeitsplan_position_id
 * @property 'ruestzeit'|'stueckzeit' $feld
 * @property string $alter_wert
 * @property string $neuer_wert
 * @property string $begruendung
 * @property int $geaendert_von
 * @property CarbonImmutable $geaendert_am
 * @property-read Benutzer $geaendertVon
 * @property-read ArbeitsplanPosition $position
 */
class ArbeitsplanAenderung extends Model
{
    protected $table = 'arbeitsplan_aenderung';

    public $timestamps = false;

    protected $fillable = ['arbeitsplan_position_id', 'feld', 'alter_wert', 'neuer_wert', 'begruendung', 'geaendert_von', 'geaendert_am'];

    protected function casts(): array
    {
        return ['geaendert_am' => 'datetime'];
    }

    /** @return BelongsTo<Benutzer, $this> Wer die Zeit geändert hat */
    public function geaendertVon(): BelongsTo
    {
        return $this->belongsTo(Benutzer::class, 'geaendert_von');
    }

    /** @return BelongsTo<ArbeitsplanPosition, $this> Der geänderte Arbeitsgang im Arbeitsplan */
    public function position(): BelongsTo
    {
        return $this->belongsTo(ArbeitsplanPosition::class, 'arbeitsplan_position_id');
    }

    /** Das geänderte Feld lesbar: „Rüstzeit“ oder „Stückzeit“ */
    public function feldText(): string
    {
        return $this->feld === 'ruestzeit' ? 'Rüstzeit' : 'Stückzeit';
    }

    /** Ganzer Satz für Meldungen, z. B. „Rüstzeit von 20,00 auf 24,00 min“ */
    public function beschreibung(): string
    {
        return $this->feldText().' von '.zahl($this->alter_wert, 2).' auf '.zahl($this->neuer_wert, 2).' min';
    }
}
