<?php

namespace Tests\Feature;

use App\Models\Apartment;
use App\Models\Building;
use App\Models\Resident;
use Tests\TestCase;

class PaymentHistoryTest extends TestCase
{
    public function test_payment_history_includes_building_and_resident_names_after_recording_payment(): void
    {
        $orgData = $this->createOrg('Test Payment Org');

        $building = Building::create([
            'owner_id' => $orgData['org']->id,
            'name'     => 'Test Building',
        ]);

        $apartment = Apartment::create([
            'owner_id'     => $orgData['org']->id,
            'building_id'  => $building->id,
            'number'       => 'A-101',
            'floor'        => 1,
            'rent_amount'  => 10000,
            'status'       => 'occupied',
        ]);

        $resident = Resident::create([
            'owner_id'     => $orgData['org']->id,
            'apartment_id' => $apartment->id,
            'name'         => 'Md Ala Uddin',
            'email'        => 'ala@example.com',
            'phone'        => '0123456789',
            'is_active'    => true,
        ]);

        $this->actingAsUser($orgData['user']);

        $response = $this->postJson('/api/payments', [
            'apartment_id'   => $apartment->id,
            'amount'         => 1200,
            'payment_method' => 'cash',
            'payment_date'   => now()->toDateString(),
            'status'         => 'completed',
            'transaction_id' => 'TXN-12345',
        ]);

        $response->assertStatus(201)
            ->assertJsonPath('data.resident_name', 'Md Ala Uddin')
            ->assertJsonPath('data.building_name', 'Test Building')
            ->assertJsonPath('data.apartment_number', 'A-101');

        $listResponse = $this->getJson('/api/payments');

        $listResponse->assertStatus(200)
            ->assertJsonPath('data.0.resident_name', 'Md Ala Uddin')
            ->assertJsonPath('data.0.building_name', 'Test Building')
            ->assertJsonPath('data.0.apartment_number', 'A-101');
    }
}
