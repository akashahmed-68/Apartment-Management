<?php

require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$app->make('Illuminate\Contracts\Console\Kernel')->bootstrap();

echo "=== Checking Data ===\n\n";

// Check invoices
$invoices = \App\Models\Invoice::all();
echo "Total Invoices: " . $invoices->count() . "\n\n";

if ($invoices->count() > 0) {
    $firstInvoice = $invoices->first();
    echo "First Invoice:\n";
    echo "  ID: " . $firstInvoice->id . "\n";
    echo "  Owner ID: " . $firstInvoice->owner_id . "\n";
    echo "  Amount: " . $firstInvoice->amount . "\n\n";
    
    // Check organization
    $org = \App\Models\Organization::find($firstInvoice->owner_id);
    if ($org) {
        echo "Organization:\n";
        echo "  ID: " . $org->id . "\n";
        echo "  Name: " . $org->name . "\n\n";
        
        // Check users for this organization
        $users = \App\Models\User::where('owner_id', $org->id)->get();
        echo "Users for this organization: " . $users->count() . "\n";
        foreach ($users as $user) {
            echo "  - " . $user->email . " (ID: " . $user->id . ")\n";
        }
    }
}

echo "\n=== All Organizations ===\n";
$orgs = \App\Models\Organization::all();
foreach ($orgs as $org) {
    $invoiceCount = \App\Models\Invoice::where('owner_id', $org->id)->count();
    $userCount = \App\Models\User::where('owner_id', $org->id)->count();
    echo "Org {$org->id}: {$org->name} - {$invoiceCount} invoices, {$userCount} users\n";
}

