<?php

// CLI-Prüfung der separat abgegebenen SQL-Beispiele. Nur in der isolierten Testinstallation ausführen.
use App\Support\SqlSkript;
use Illuminate\Contracts\Console\Kernel;
use Illuminate\Support\Facades\DB;

require __DIR__.'/../../vendor/autoload.php';
$app = require __DIR__.'/../../bootstrap/app.php';
$app->make(Kernel::class)->bootstrap();
$pdo = DB::connection()->getPdo();
if ($pdo->query('SELECT DATABASE()')->fetchColumn() !== 'fa_digital_test') {
    throw new RuntimeException('Nur auf der isolierten Testdatenbank ausführen.');
}
function inventory(PDO $pdo): array
{
    $result = [];
    foreach (SqlSkript::tabellen('01_schema.sql') as $table) {
        $rows = $pdo->query("SELECT * FROM `{$table}` ORDER BY id")->fetchAll(PDO::FETCH_ASSOC);
        $result[$table] = hash('sha256', serialize($rows));
    }

    return $result;
}
$before = inventory($pdo);
foreach (['04_abfragen.sql', '05_beispielablaeufe.sql'] as $file) {
    $count = 0;
    $rollbacks = 0;
    foreach (SqlSkript::anweisungen(SqlSkript::inhalt($file)) as $statement) {
        if (preg_match('/^USE\s/i', $statement)) {
            continue;
        }
        $query = $pdo->query($statement);
        $query->closeCursor();
        $count++;
        $rollbacks += strtoupper(trim($statement)) === 'ROLLBACK' ? 1 : 0;
    }
    if ($before !== inventory($pdo) || $pdo->inTransaction()) {
        throw new RuntimeException("Unerwartete Datenänderung durch {$file}");
    }
    echo "PASS {$file} ({$count} Anweisungen, {$rollbacks} Rollbacks, identischer Inhalt aller 14 Fachtabellen)\n";
}
