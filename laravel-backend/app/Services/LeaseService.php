<?php

namespace App\Services;

use App\Models\Apartment;
use App\Models\Lease;
use App\Models\Resident;
use App\Models\RentHistory;
use Carbon\Carbon;

class LeaseService
{
    /**
     * Create a lease for a resident and mark the apartment as occupied.
     */
    public function createWithResident(Resident $resident, array $data): Lease
    {
        $org        = $resident->organization;
        $minStay    = $org->min_stay_months ?? 3;
        $startDate  = Carbon::parse($data['start_date']);
        $endDate    = $startDate->copy()->addMonths($minStay);
        $rentAmount = $data['rent_amount'] ?? $resident->apartment?->rent_amount ?? 0;

        $lease = Lease::create([
            'owner_id'     => $resident->owner_id,
            'resident_id'  => $resident->id,
            'apartment_id' => $resident->apartment_id,
            'rent_amount'  => $rentAmount,
            'start_date'   => $startDate->toDateString(),
            'end_date'     => $endDate->toDateString(),
            'status'       => 'active',
        ]);

        // Mark apartment as occupied
        if ($resident->apartment_id) {
            Apartment::where('id', $resident->apartment_id)
                ->update(['status' => 'occupied']);
        }

        return $lease;
    }

    /**
     * Expire all active leases for a resident and free the apartment.
     */
    public function expireForResident(Resident $resident): void
    {
        $activeLeases = Lease::where('resident_id', $resident->id)
            ->where('status', 'active')
            ->get();

        foreach ($activeLeases as $lease) {
            $lease->update(['status' => 'expired']);

            // Free the apartment
            Apartment::where('id', $lease->apartment_id)
                ->update(['status' => 'available']);
        }
    }

    /**
     * Transfer a resident to a new apartment:
     * - Free old apartment
     * - Occupy new apartment
     * - Update active lease's apartment_id
     */
    public function transferApartment(Resident $resident, int $newApartmentId): void
    {
        $oldApartmentId = $resident->apartment_id;

        // Free old apartment
        if ($oldApartmentId && $oldApartmentId !== $newApartmentId) {
            Apartment::where('id', $oldApartmentId)->update(['status' => 'available']);
        }

        // Occupy new apartment
        Apartment::where('id', $newApartmentId)->update(['status' => 'occupied']);

        // Update active lease
        Lease::where('resident_id', $resident->id)
            ->where('status', 'active')
            ->update(['apartment_id' => $newApartmentId]);
    }

    /**
     * Record a rent change in rent_history.
     */
    public function recordRentChange(
        Lease $lease,
        float $oldRent,
        float $newRent,
        string $effectiveDate,
        ?int $changedBy = null,
        ?string $reason = null
    ): void {
        if (abs($oldRent - $newRent) < 0.01) {
            return; // No change
        }

        RentHistory::create([
            'owner_id'       => $lease->owner_id,
            'lease_id'       => $lease->id,
            'apartment_id'   => $lease->apartment_id,
            'resident_id'    => $lease->resident_id,
            'old_rent'       => $oldRent,
            'new_rent'       => $newRent,
            'effective_date' => $effectiveDate,
            'reason'         => $reason,
            'changed_by'     => $changedBy,
        ]);
    }
}
