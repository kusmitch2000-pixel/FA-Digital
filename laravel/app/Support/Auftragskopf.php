<?php

namespace App\Support;

/**
 * Eingaberegeln für den Kopf eines Fertigungsauftrags: Menge, Liefertermin, Kunde, Bemerkung, Zertifikate.
 * „Auftrag anlegen“ und „Auftrag bearbeiten“ nutzen dieselben Regeln, damit beide Formulare gleich prüfen.
 */
class Auftragskopf
{
    /** @return array<string, list<string>> */
    public static function regeln(): array
    {
        return [
            'menge' => ['required', 'integer', 'min:1', 'max:100000'],
            // after_or_equal:today = Liefertermin nicht in der Vergangenheit
            'liefertermin' => ['required', 'date', 'after_or_equal:today'],
            'kunde' => ['nullable', 'string', 'max:100'],
            'bemerkung' => ['nullable', 'string', 'max:255'],
            'zertifikate' => ['array'],
            'zertifikate.*' => ['integer', 'exists:zertifikatsart,id'],
        ];
    }
}
