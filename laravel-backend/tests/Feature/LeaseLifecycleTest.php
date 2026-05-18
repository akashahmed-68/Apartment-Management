<?php

namespace Tests\Feature;

use App\Models\Apartment;
use App\Models\Building;
use Tests\TestCase;

class LeaseLifecycleTest extends TestCase
{
    #[\PHPUnit\Framework\Attributes\Test]
    public function creating_resident_with_lease_start_creates_lease_with_correct_end_date(): void
    {
        ['org' => $org, 'user' => $user] = $this->createOrg();
        $org->update(['min_stay_months' => 3]);

        $building = Building::create(['owner_id' => $org->id, 'name' => 'Test Building']);
        $apartment = Apartment::create([
            'owner_id'    => $org->id,
            'building_id' => $building->id,
            'number'      => '101',
            'floor'       => 1,
            'rent_amount' => 8000,
            'status'      => 'available',
        ]);

        $this->actingAsUser($user);

        $leaseStart = '2026-01-01';

        $response = $this->postJson('/api/tenants', [
            'name'         => 'Test Resident',
            'email'        => 'resident@test.com',
            'apartment_id' => $apartment->id,
            'lease_start'  => $leaseStart,
        ]);

        $response->assertStatus(201);

        $this->assertDatabaseHas('leases', [
            'apartment_id' => $apartment->id,
            'status'       => 'active',
        ]);

        $lease = \App\Models\Lease::where('apartment_id', $apartment->id)->first();
        $this->assertEquals('2026-01-01', $lease->start_date->toDateString());
        $this->assertEquals('2026-04-01', $lease->end_date->toDateString());

        // Apartment should be occupied
        $this->assertDatabaseHas('apartments', [
            'id'     => $apartment->id,
            'status' => 'occupied',
        ]);
    }

    #[\PHPUnit\Framework\Attributes\Test]
    public function deactivating_resident_expires_lease_and_frees_apartment(): void
    {
        ['org' => $org, 'user' => $user] = $this->createOrg();

        $building = Building::create(['owner_id' => $org->id, 'name' => 'Test Building']);
        $apartment = Apartment::create([
            'owner_id'    => $org->id,
            'building_id' => $building->id,
            'number'      => '102',
            'floor'       => 1,
            'rent_amount' => 8000,
            'status'      => 'available',
        ]);

        $this->actingAsUser($user);

        // Create resident with lease
        $createResponse = $this->postJson('/api/tenants', [
            'name'         => 'Active Resident',
            'email'        => 'active@test.com',
            'apartment_id' => $apartment->id,
            'lease_start'  => now()->toDateString(),
        ]);

        $residentId = $createResponse->json('data.id');

        // Deactivate resident
        $this->putJson("/api/tenants/{$residentId}/toggle-status")
            ->assertOk();

        // Lease should be expired
        $this->assertDatabaseHas('leases', [
            'resident_id' => $residentId,
            'status'      => 'expired',
        ]);

        // Apartment should be available again
        $this->assertDatabaseHas('apartments', [
            'id'     => $apartment->id,
            'status' => 'available',
        ]);
    }

    #[\PHPUnit\Framework\Attributes\Test]
    public function min_stay_months_setting_affects_lease_end_date(): void
    {
        ['org' => $org, 'user' => $user] = $this->createOrg();
        $org->update(['min_stay_months' => 6]); // 6 months instead of default 3

        $building = Building::create(['owner_id' => $org->id, 'name' => 'Test Building']);
        $apartment = Apartment::create([
            'owner_id'    => $org->id,
            'building_id' => $building->id,
            'number'      => '103',
            'floor'       => 1,
            'rent_amount' => 8000,
            'status'      => 'available',
        ]);

        $this->actingAsUser($user);

        $this->postJson('/api/tenants', [
            'name'         => 'Six Month Resident',
            'apartment_id' => $apartment->id,
            'lease_start'  => '2026-01-01',
        ])->assertStatus(201);

        $lease6 = \App\Models\Lease::where('apartment_id', $apartment->id)->first();
        $this->assertEquals('2026-01-01', $lease6->start_date->toDateString());
        $this->assertEquals('2026-07-01', $lease6->end_date->toDateString());
    }
}
