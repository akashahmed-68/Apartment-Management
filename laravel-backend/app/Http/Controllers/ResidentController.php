<?php

namespace App\Http\Controllers;

use App\Models\Apartment;
use App\Models\Resident;
use App\Services\LeaseService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;

class ResidentController extends ApiController
{
    public function __construct(private LeaseService $leaseService) {}

    // GET /api/tenants
    public function index(Request $request): JsonResponse
    {
        $ownerId = $request->user()->owner_id;
        
        $query = Resident::with(['apartment.building', 'activeLease'])
            ->where('owner_id', $ownerId);

        if ($request->has('is_active')) {
            $query->where('is_active', (bool) $request->is_active);
        }

        if ($search = $request->search) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('email', 'like', "%{$search}%")
                  ->orWhere('phone', 'like', "%{$search}%");
            });
        }

        return $this->paginatedResponse($query->orderByDesc('created_at'));
    }

    // POST /api/tenants
    public function store(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'name'         => 'required|string|max:255',
            'email'        => 'nullable|email|max:255',
            'phone'        => 'nullable|string|max:20',
            'apartment_id' => 'nullable|integer',
            'lease_start'  => 'nullable|date',
            'rent_amount'  => 'nullable|numeric|min:0',
        ]);

        if ($validator->fails()) {
            return $this->errorResponse('VALIDATION_ERROR', $validator->errors()->first(), 422);
        }

        $ownerId = $request->user()->owner_id;

        $resident = DB::transaction(function () use ($request, $ownerId) {
            $resident = Resident::create([
                'owner_id'     => $ownerId,
                'apartment_id' => $request->apartment_id,
                'name'         => $request->name,
                'email'        => $request->email,
                'phone'        => $request->phone,
                'is_active'    => true,
            ]);

            if ($request->apartment_id && $request->lease_start) {
                $this->leaseService->createWithResident($resident, [
                    'start_date'  => $request->lease_start,
                    'rent_amount' => $request->rent_amount,
                ]);
            } elseif ($request->apartment_id) {
                // If apartment is assigned but no lease start date, still mark as occupied
                Apartment::where('id', $request->apartment_id)
                    ->update(['status' => 'occupied']);
            }

            return $resident;
        });

        return $this->createdResponse(
            $resident->load(['apartment', 'activeLease']),
            'Resident created successfully.'
        );
    }

    // GET /api/tenants/{id}
    public function show(int $id): JsonResponse
    {
        $resident = Resident::with(['apartment', 'activeLease'])->findOrFail($id);
        return $this->successResponse($resident);
    }

    // PUT /api/tenants/{id}
    public function update(Request $request, int $id): JsonResponse
    {
        $resident = Resident::findOrFail($id);

        $validator = Validator::make($request->all(), [
            'name'         => 'required|string|max:255',
            'email'        => 'nullable|email|max:255',
            'phone'        => 'nullable|string|max:20',
            'apartment_id' => 'nullable|integer',
            'lease_start'  => 'nullable|date',
            'rent_amount'  => 'nullable|numeric|min:0',
        ]);

        if ($validator->fails()) {
            return $this->errorResponse('VALIDATION_ERROR', $validator->errors()->first(), 422);
        }

        DB::transaction(function () use ($request, $resident) {
            $newApartmentId = $request->apartment_id;

            // Handle apartment transfer
            if ($newApartmentId && $newApartmentId !== $resident->apartment_id) {
                $this->leaseService->transferApartment($resident, $newApartmentId);
            }

            // Track rent change if rent_amount provided and differs from active lease
            if ($request->has('rent_amount')) {
                $activeLease = $resident->activeLease;
                if ($activeLease && abs((float) $activeLease->rent_amount - (float) $request->rent_amount) > 0.01) {
                    $this->leaseService->recordRentChange(
                        $activeLease,
                        (float) $activeLease->rent_amount,
                        (float) $request->rent_amount,
                        now()->toDateString(),
                        request()->user()?->id,
                        'Updated via resident management'
                    );
                    $activeLease->update(['rent_amount' => $request->rent_amount]);
                }
            }

            $resident->update([
                'name'         => $request->name,
                'email'        => $request->email,
                'phone'        => $request->phone,
                'apartment_id' => $newApartmentId ?? $resident->apartment_id,
            ]);
        });

        return $this->successResponse(
            $resident->fresh(['apartment', 'activeLease']),
            'Resident updated successfully.'
        );
    }

    // PUT /api/tenants/{id}/toggle-status
    public function toggleStatus(int $id): JsonResponse
    {
        $resident = Resident::findOrFail($id);

        DB::transaction(function () use ($resident) {
            $newStatus = ! $resident->is_active;

            if (! $newStatus) {
                // Deactivating: expire leases and free apartment
                $this->leaseService->expireForResident($resident);
            }

            $resident->update(['is_active' => $newStatus]);
        });

        return $this->successResponse(
            $resident->fresh(['apartment', 'activeLease']),
            'Resident status updated.'
        );
    }

    // DELETE /api/tenants/{id}
    public function destroy(int $id): JsonResponse
    {
        $resident = Resident::findOrFail($id);

        DB::transaction(function () use ($resident) {
            $this->leaseService->expireForResident($resident);
            $resident->update(['is_active' => false]);
            $resident->delete();
        });

        return $this->noContentResponse();
    }
}
