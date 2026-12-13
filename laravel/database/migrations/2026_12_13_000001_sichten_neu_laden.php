<?php

use App\Support\SqlSkript;
use Illuminate\Database\Migrations\Migration;

// Drei Sichten in datenbank/03_sichten.sql wurden nach dem Code-Review vom 09.12.2026 korrigiert
// (Hallenansicht, letzte Buchungen, Unterbrechungen). Diese Migration lädt die Sichten in
// bestehenden Datenbanken neu. Tabellen und Daten bleiben unverändert.
return new class extends Migration
{
    public function up(): void
    {
        SqlSkript::ausfuehren('03_sichten.sql');
    }

    public function down(): void
    {
        // Nichts zu tun: Die Sichten kommen immer aus 03_sichten.sql
    }
};
