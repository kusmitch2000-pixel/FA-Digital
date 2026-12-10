<?php

namespace Tests\Unit;

use App\Support\SqlSkript;
use PHPUnit\Framework\TestCase;

class SqlKommentarTest extends TestCase
{
    public function test_blockkommentar_trennt_benachbarte_sql_woerter(): void
    {
        $this->assertMatchesRegularExpression('/^SELECT\s+42$/', SqlSkript::anweisungen('SELECT/* Abstand */42;')[0]);
    }
}
