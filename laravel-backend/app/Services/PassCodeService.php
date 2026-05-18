<?php

namespace App\Services;

use App\Models\Visitor;
use Illuminate\Support\Str;

class PassCodeService
{
    /**
     * Generate a unique 6-character uppercase alphanumeric pass code.
     * Retries until globally unique across all visitor records.
     */
    public function generate(): string
    {
        do {
            $code = strtoupper(Str::random(6));
        } while (Visitor::where('pass_code', $code)->exists());

        return $code;
    }
}
