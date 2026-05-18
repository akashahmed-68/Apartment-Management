<?php

namespace Database\Seeders;

use App\Models\Apartment;
use App\Models\Building;
use App\Models\Invoice;
use App\Models\Lease;
use App\Models\Organization;
use App\Models\Resident;
use Illuminate\Database\Seeder;

class SampleDataSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Get the first organization (yours)
        $org = Organization::first();

        if (!$org) {
            $this->command->error('No organization found! Please register first.');
            return;
        }

        $this->command->info("Adding sample data for organization: {$org->name}");

        // Create a building
        $building = Building::firstOrCreate(
            ['owner_id' => $org->id, 'name' => 'Main Building'],
            [
                'address' => '123 Main Street, Dhaka',
                'total_floors' => 5,
            ]
        );

        $this->command->info("Building created: {$building->name}");

        // Create apartments
        $apartments = [];
        for ($floor = 1; $floor <= 3; $floor++) {
            foreach (['A', 'B'] as $unit) {
                $apartment = Apartment::firstOrCreate(
                    [
                        'owner_id' => $org->id,
                        'building_id' => $building->id,
                        'number' => "{$floor}{$unit}",
                    ],
                    [
                        'floor' => $floor,
                        'rent_amount' => 15000 + ($floor * 2000),
                        'status' => 'occupied',
                        'description' => "Apartment {$floor}{$unit} on floor {$floor}",
                    ]
                );
                $apartments[] = $apartment;
            }
        }

        $this->command->info("Created " . count($apartments) . " apartments");

        // Create residents and leases
        $residents = [
            ['name' => 'Md. Rahim Uddin', 'email' => 'rahim@example.com', 'phone' => '01712345678'],
            ['name' => 'Fatema Begum', 'email' => 'fatema@example.com', 'phone' => '01812345678'],
            ['name' => 'Karim Hossain', 'email' => 'karim@example.com', 'phone' => '01912345678'],
            ['name' => 'Ayesha Rahman', 'email' => 'ayesha@example.com', 'phone' => '01612345678'],
            ['name' => 'Shakib Ahmed', 'email' => 'shakib@example.com', 'phone' => '01512345678'],
            ['name' => 'Nusrat Jahan', 'email' => 'nusrat@example.com', 'phone' => '01412345678'],
        ];

        foreach ($apartments as $index => $apartment) {
            if ($index >= count($residents)) break;

            $residentData = $residents[$index];

            // Create resident
            $resident = Resident::firstOrCreate(
                [
                    'owner_id' => $org->id,
                    'email' => $residentData['email'],
                ],
                [
                    'apartment_id' => $apartment->id,
                    'name' => $residentData['name'],
                    'phone' => $residentData['phone'],
                    'is_active' => true,
                ]
            );

            // Create lease
            $lease = Lease::firstOrCreate(
                [
                    'owner_id' => $org->id,
                    'resident_id' => $resident->id,
                    'apartment_id' => $apartment->id,
                ],
                [
                    'rent_amount' => $apartment->rent_amount,
                    'start_date' => now()->subMonths(3)->toDateString(),
                    'end_date' => now()->addMonths(9)->toDateString(),
                    'status' => 'active',
                ]
            );

            // Create invoices for the last 2 months
            for ($monthsAgo = 1; $monthsAgo >= 0; $monthsAgo--) {
                $dueDate = now()->subMonths($monthsAgo)->day(5);
                
                $status = 'unpaid';
                $paidAt = null;
                
                // Make some invoices paid
                if ($monthsAgo > 0 && $index % 2 === 0) {
                    $status = 'paid';
                    $paidAt = $dueDate->copy()->addDays(2);
                }

                Invoice::firstOrCreate(
                    [
                        'owner_id' => $org->id,
                        'resident_id' => $resident->id,
                        'apartment_id' => $apartment->id,
                        'due_date' => $dueDate->toDateString(),
                    ],
                    [
                        'lease_id' => $lease->id,
                        'amount' => $apartment->rent_amount,
                        'status' => $status,
                        'paid_at' => $paidAt,
                        'notes' => "Monthly rent for " . $dueDate->format('F Y'),
                    ]
                );
            }

            $this->command->info("Created resident: {$resident->name} with lease and invoices");
        }

        $invoiceCount = Invoice::where('owner_id', $org->id)->count();
        $this->command->info("✅ Sample data created successfully!");
        $this->command->info("Total invoices: {$invoiceCount}");
    }
}

