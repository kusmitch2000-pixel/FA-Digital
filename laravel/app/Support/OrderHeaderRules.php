<?php

namespace App\Support;

/** Gemeinsame Eingabegrenzen für Anlage und Änderung eines Fertigungsauftrags. */
class OrderHeaderRules
{
    /** @return array<string, list<string>> */
    public static function validationRules(): array
    {
        return [
            'menge' => ['required', 'integer', 'min:1', 'max:100000'],
            'liefertermin' => ['required', 'date', 'after_or_equal:today'],
            'kunde' => ['nullable', 'string', 'max:100'],
            'bemerkung' => ['nullable', 'string', 'max:255'],
            'zertifikate' => ['array'],
            'zertifikate.*' => ['integer', 'exists:zertifikatsart,id'],
        ];
    }
}
