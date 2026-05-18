<?php

require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$app->make('Illuminate\Contracts\Console\Kernel')->bootstrap();

use App\Models\User;
use App\Models\Role;
use Illuminate\Support\Facades\Hash;

echo "Creating user for Organization 1...\n\n";

// Check if user already exists
$existingUser = User::where('email', 'owner@testorg.com')->first();
if ($existingUser) {
    echo "User already exists: owner@testorg.com\n";
    echo "You can login with:\n";
    echo "  Email: owner@testorg.com\n";
    echo "  Password: password123\n";
    exit;
}

// Create user
$user = User::create([
    'owner_id' => 1,
    'name' => 'Test Organization Owner',
    'email' => 'owner@testorg.com',
    'password' => Hash::make('password123'),
    'is_active' => true,
]);

// Assign owner role
$ownerRole = Role::where('name', 'owner')->first();
if ($ownerRole) {
    $user->roles()->attach($ownerRole->id);
}

echo "✅ User created successfully!\n\n";
echo "Login credentials:\n";
echo "  Email: owner@testorg.com\n";
echo "  Password: password123\n\n";
echo "This user belongs to Organization 1 (Test Organization) which has 12 invoices.\n";

