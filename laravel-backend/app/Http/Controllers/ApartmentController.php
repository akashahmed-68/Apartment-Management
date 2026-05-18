<?php

namespace App\Http\Controllers;

use App\Models\Apartment;
use App\Models\Building;
use App\Models\Lease;
use App\Models\Resident;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;

class ApartmentController extends ApiController
{
    // GET /api/apartments
    public function index(Request $request): JsonResponse
    {
        $ownerId = $request->user()->owner_id;
        
        $query = Apartment::with(['building', 'activeResident'])
            ->withCount('residents')
            ->where('owner_id', $ownerId);

        if ($status = $request->status) {
            $query->where('status', $status);
        }

        if ($buildingId = $request->building_id) {
            $query->where('building_id', $buildingId);
        }

        if ($search = $request->search) {
            $query->where('number', 'like', "%{$search}%");
        }

        return $this->paginatedResponse($query->orderByDesc('created_at'));
    }

    // POST /api/apartments
    public function store(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'number'      => 'required|string|max:50',
            'floor'       => 'nullable|integer|min:0',
            'rent_amount' => 'nullable|numeric|min:0',
            'building_id' => 'nullable|integer',
            'status'      => 'nullable|in:available,occupied,maintenance',
            'description' => 'nullable|string',
        ]);

        if ($validator->fails()) {
            return $this->errorResponse('VALIDATION_ERROR', $validator->errors()->first(), 422);
        }

        $ownerId    = $request->user()->owner_id;
        $buildingId = $request->building_id;

        // Auto-resolve building
        if (! $buildingId) {
            $building = Building::where('owner_id', $ownerId)->first();
            if (! $building) {
                $building = Building::create([
                    'owner_id' => $ownerId,
                    'name'     => 'Main Building',
                ]);
            }
            $buildingId = $building->id;
        }

        $apartment = Apartment::create([
            'owner_id'    => $ownerId,
            'building_id' => $buildingId,
            'number'      => $request->number,
            'floor'       => $request->floor ?? 1,
            'rent_amount' => $request->rent_amount ?? 0,
            'status'      => $request->status ?? 'available',
            'description' => $request->description,
        ]);

        return $this->createdResponse($apartment->load('building'), 'Apartment created successfully.');
    }

    // GET /api/apartments/{id}
    public function show(int $id): JsonResponse
    {
        $apartment = Apartment::with(['building', 'activeResident', 'activeLease'])->findOrFail($id);
        return $this->successResponse($apartment);
    }

    // PUT /api/apartments/{id}
    public function update(Request $request, int $id): JsonResponse
    {
        $apartment = Apartment::findOrFail($id);

        $validator = Validator::make($request->all(), [
            'number'      => 'required|string|max:50',
            'floor'       => 'nullable|integer|min:0',
            'rent_amount' => 'nullable|numeric|min:0',
            'building_id' => 'nullable|integer',
            'status'      => 'nullable|in:available,occupied,maintenance',
            'description' => 'nullable|string',
        ]);

        if ($validator->fails()) {
            return $this->errorResponse('VALIDATION_ERROR', $validator->errors()->first(), 422);
        }

        $apartment->update($request->only('number', 'floor', 'rent_amount', 'building_id', 'status', 'description'));

        return $this->successResponse($apartment->load('building'), 'Apartment updated successfully.');
    }

    // DELETE /api/apartments/{id}
    public function destroy(int $id): JsonResponse
    {
        $apartment = Apartment::findOrFail($id);
        $apartment->delete();
        return $this->noContentResponse();
    }

    // GET /api/apartments/statistics
    public function statistics(Request $request): JsonResponse
    {
        $ownerId = $request->user()->owner_id;

        $stats = Apartment::where('owner_id', $ownerId)
            ->selectRaw('
                COUNT(*) as total,
                SUM(status = "available") as available,
                SUM(status = "occupied") as occupied,
                SUM(status = "maintenance") as maintenance
            ')
            ->first();

        $total        = (int) $stats->total;
        $occupied     = (int) $stats->occupied;
        $occupancyRate = $total > 0 ? round(($occupied / $total) * 100, 2) : 0;

        return $this->successResponse([
            'total'          => $total,
            'available'      => (int) $stats->available,
            'occupied'       => $occupied,
            'maintenance'    => (int) $stats->maintenance,
            'occupancy_rate' => $occupancyRate,
        ]);
    }

    // POST /api/apartments/bulk-update-status
    public function bulkUpdateStatus(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'ids'    => 'required|array',
            'ids.*'  => 'integer',
            'status' => 'required|in:available,occupied,maintenance',
        ]);

        if ($validator->fails()) {
            return $this->errorResponse('VALIDATION_ERROR', $validator->errors()->first(), 422);
        }

        $ownerId = $request->user()->owner_id;

        $updated = Apartment::where('owner_id', $ownerId)
            ->whereIn('id', $request->ids)
            ->update(['status' => $request->status]);

        return $this->successResponse(['updated' => $updated], 'Bulk status update successful.');
    }

    // GET /api/apartments/{id}/tenants
    public function residents(int $id): JsonResponse
    {
        $apartment = Apartment::findOrFail($id);
        $residents = Resident::with('activeLease')
            ->where('apartment_id', $apartment->id)
            ->get();

        return $this->successResponse($residents);
    }

    // POST /api/apartments/{id}/tenants
    public function assignResident(Request $request, int $id): JsonResponse
    {
        $apartment = Apartment::findOrFail($id);

        $validator = Validator::make($request->all(), [
            'name'        => 'required|string|max:255',
            'email'       => 'nullable|email',
            'phone'       => 'nullable|string|max:20',
            'lease_start' => 'nullable|date',
            'rent_amount' => 'nullable|numeric|min:0',
        ]);

        if ($validator->fails()) {
            return $this->errorResponse('VALIDATION_ERROR', $validator->errors()->first(), 422);
        }

        $ownerId = $request->user()->owner_id;

        $resident = DB::transaction(function () use ($request, $apartment, $ownerId) {
            $resident = Resident::create([
                'owner_id'     => $ownerId,
                'apartment_id' => $apartment->id,
                'name'         => $request->name,
                'email'        => $request->email,
                'phone'        => $request->phone,
                'is_active'    => true,
            ]);

            if ($request->lease_start) {
                $org           = $request->user()->organization;
                $minStay       = $org->min_stay_months ?? 3;
                $rentAmount    = $request->rent_amount ?? $apartment->rent_amount;

                Lease::create([
                    'owner_id'     => $ownerId,
                    'resident_id'  => $resident->id,
                    'apartment_id' => $apartment->id,
                    'rent_amount'  => $rentAmount,
                    'start_date'   => $request->lease_start,
                    'end_date'     => \Carbon\Carbon::parse($request->lease_start)->addMonths($minStay)->toDateString(),
                    'status'       => 'active',
                ]);

                $apartment->update(['status' => 'occupied']);
            }

            return $resident;
        });

        return $this->createdResponse($resident->load('activeLease'), 'Resident assigned successfully.');
    }

    // DELETE /api/apartments/{id}/tenants/{residentId}
    public function removeResident(int $id, int $residentId): JsonResponse
    {
        $apartment = Apartment::findOrFail($id);
        $resident  = Resident::where('apartment_id', $apartment->id)->findOrFail($residentId);

        DB::transaction(function () use ($resident, $apartment) {
            // Expire active leases
            Lease::where('resident_id', $resident->id)
                ->where('status', 'active')
                ->update(['status' => 'expired']);

            // Free apartment
            $apartment->update(['status' => 'available']);

            // Soft delete resident
            $resident->update(['is_active' => false]);
            $resident->delete();
        });

        return $this->noContentResponse();
    }
}
