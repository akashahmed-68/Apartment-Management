<?php

namespace Tests\Feature;

use App\Models\Apartment;
use App\Models\Building;
use App\Models\Lease;
use App\Models\Resident;
use Tests\TestCase;

class InvoiceTest extends TestCase
{
    private function setupApartmentWithLease(array $orgData): array
    {
        ['org' => $org, 'user' => $user] = $orgData;

        $building = Building::create(['owner_id' => $org->id, 'name' => 'Test Building']);
        $apartment = Apartment::create([
            'owner_id'    => $org->id,
            'building_id' => $building->id,
            'number'      => '101',
            'floor'       => 1,
            'rent_amount' => 10000,
            'status'      => 'occupied',
        ]);

        $resident = Resident::create([
            'owner_id'     => $org->id,
            'apartment_id' => $apartment->id,
            'name'         => 'Test Resident',
            'is_active'    => true,
        ]);

        $lease = Lease::create([
            'owner_id'     => $org->id,
            'resident_id'  => $resident->id,
            'apartment_id' => $apartment->id,
            'rent_amount'  => 10000,
            'start_date'   => '2026-01-01',
            'end_date'     => '2026-12-31',
            'status'       => 'active',
        ]);

        return compact('apartment', 'resident', 'lease');
    }

    #[\PHPUnit\Framework\Attributes\Test]
    public function bulk_generate_creates_invoices_for_active_leases(): void
    {
        $orgData = $this->createOrg();
        $this->setupApartmentWithLease($orgData);

        $this->actingAsUser($orgData['user']);

        $response = $this->postJson('/api/invoices/generate', [
            'month'   => '2026-06',
            'due_day' => 5,
        ]);

        $response->assertOk()
            ->assertJsonPath('data.generated', 1);

        $this->assertDatabaseHas('invoices', [
            'owner_id' => $orgData['org']->id,
            'amount'   => 10000,
            'status'   => 'unpaid',
        ]);
    }

    #[\PHPUnit\Framework\Attributes\Test]
    public function duplicate_generation_returns_zero(): void
    {
        $orgData = $this->createOrg();
        $this->setupApartmentWithLease($orgData);

        $this->actingAsUser($orgData['user']);

        // Generate once
        $this->postJson('/api/invoices/generate', ['month' => '2026-06', 'due_day' => 5]);

        // Generate again for same month
        $response = $this->postJson('/api/invoices/generate', ['month' => '2026-06', 'due_day' => 5]);

        $response->assertOk()
            ->assertJsonPath('data.generated', 0);
    }

    #[\PHPUnit\Framework\Attributes\Test]
    public function mark_paid_creates_payment_record_atomically(): void
    {
        $orgData = $this->createOrg();
        $this->setupApartmentWithLease($orgData);

        $this->actingAsUser($orgData['user']);

        // Generate invoice
        $this->postJson('/api/invoices/generate', ['month' => '2026-06', 'due_day' => 5]);

        $invoice = \App\Models\Invoice::where('owner_id', $orgData['org']->id)->first();

        // Mark as paid
        $response = $this->postJson("/api/invoices/{$invoice->id}/mark-paid", [
            'payment_method' => 'bkash',
            'transaction_id' => 'TXN123456',
        ]);

        $response->assertOk();

        // Invoice should be paid
        $this->assertDatabaseHas('invoices', [
            'id'     => $invoice->id,
            'status' => 'paid',
        ]);

        // Payment record should exist
        $this->assertDatabaseHas('payments', [
            'invoice_id'     => $invoice->id,
            'payment_method' => 'bkash',
            'status'         => 'completed',
        ]);
    }
}
