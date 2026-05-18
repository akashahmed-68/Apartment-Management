<?php

namespace Tests\Feature;

use App\Models\Apartment;
use App\Models\Building;
use App\Models\MaintenanceRequest;
use App\Models\Payment;
use App\Models\Resident;
use App\Models\Visitor;
use Tests\TestCase;

class MultiTenantIsolationTest extends TestCase
{
    #[\PHPUnit\Framework\Attributes\Test]
    public function user_from_org_a_cannot_see_apartments_from_org_b(): void
    {
        ['org' => $orgA, 'user' => $userA] = $this->createOrg('Org A');
        ['org' => $orgB, 'user' => $userB] = $this->createOrg('Org B');

        $buildingB = Building::create(['owner_id' => $orgB->id, 'name' => 'Building B']);
        $apartmentB = Apartment::create([
            'owner_id'    => $orgB->id,
            'building_id' => $buildingB->id,
            'number'      => 'B-101',
            'floor'       => 1,
            'rent_amount' => 5000,
            'status'      => 'available',
        ]);

        $this->actingAsUser($userA);

        // List apartments — should not include Org B's apartment
        $response = $this->getJson('/api/apartments');
        $response->assertOk();
        $ids = collect($response->json('data'))->pluck('id')->toArray();
        $this->assertNotContains($apartmentB->id, $ids);

        // Direct access should return 404
        $this->getJson("/api/apartments/{$apartmentB->id}")->assertNotFound();
    }

    #[\PHPUnit\Framework\Attributes\Test]
    public function user_from_org_a_cannot_see_residents_from_org_b(): void
    {
        ['org' => $orgA, 'user' => $userA] = $this->createOrg('Org A');
        ['org' => $orgB] = $this->createOrg('Org B');

        $buildingB = Building::create(['owner_id' => $orgB->id, 'name' => 'Building B']);
        $aptB = Apartment::create(['owner_id' => $orgB->id, 'building_id' => $buildingB->id, 'number' => 'B-101', 'floor' => 1, 'rent_amount' => 0, 'status' => 'available']);
        $residentB = Resident::create(['owner_id' => $orgB->id, 'apartment_id' => $aptB->id, 'name' => 'Resident B', 'is_active' => true]);

        $this->actingAsUser($userA);

        $response = $this->getJson('/api/tenants');
        $response->assertOk();
        $ids = collect($response->json('data'))->pluck('id')->toArray();
        $this->assertNotContains($residentB->id, $ids);

        $this->getJson("/api/tenants/{$residentB->id}")->assertNotFound();
    }

    #[\PHPUnit\Framework\Attributes\Test]
    public function user_from_org_a_cannot_see_payments_from_org_b(): void
    {
        ['org' => $orgA, 'user' => $userA] = $this->createOrg('Org A');
        ['org' => $orgB] = $this->createOrg('Org B');

        $buildingB = Building::create(['owner_id' => $orgB->id, 'name' => 'Building B']);
        $aptB = Apartment::create(['owner_id' => $orgB->id, 'building_id' => $buildingB->id, 'number' => 'B-101', 'floor' => 1, 'rent_amount' => 0, 'status' => 'available']);
        $paymentB = Payment::create([
            'owner_id'       => $orgB->id,
            'apartment_id'   => $aptB->id,
            'amount'         => 5000,
            'payment_method' => 'cash',
            'status'         => 'completed',
            'payment_date'   => now()->toDateString(),
        ]);

        $this->actingAsUser($userA);

        $response = $this->getJson('/api/payments');
        $response->assertOk();
        $ids = collect($response->json('data'))->pluck('id')->toArray();
        $this->assertNotContains($paymentB->id, $ids);
    }

    #[\PHPUnit\Framework\Attributes\Test]
    public function user_from_org_a_cannot_see_complaints_from_org_b(): void
    {
        ['org' => $orgA, 'user' => $userA] = $this->createOrg('Org A');
        ['org' => $orgB, 'user' => $userB] = $this->createOrg('Org B');

        $complaintB = MaintenanceRequest::create([
            'owner_id'    => $orgB->id,
            'submitted_by' => $userB->id,
            'title'       => 'Org B Complaint',
            'description' => 'Test',
            'priority'    => 'medium',
            'status'      => 'open',
        ]);

        $this->actingAsUser($userA);

        $response = $this->getJson('/api/complaints');
        $response->assertOk();
        $ids = collect($response->json('data'))->pluck('id')->toArray();
        $this->assertNotContains($complaintB->id, $ids);
    }

    #[\PHPUnit\Framework\Attributes\Test]
    public function user_from_org_a_cannot_see_visitors_from_org_b(): void
    {
        ['org' => $orgA, 'user' => $userA] = $this->createOrg('Org A');
        ['org' => $orgB] = $this->createOrg('Org B');

        $visitorB = Visitor::create([
            'owner_id' => $orgB->id,
            'name'     => 'Visitor B',
            'status'   => 'pending',
        ]);

        $this->actingAsUser($userA);

        $response = $this->getJson('/api/visitors');
        $response->assertOk();
        $ids = collect($response->json('data'))->pluck('id')->toArray();
        $this->assertNotContains($visitorB->id, $ids);
    }
}
