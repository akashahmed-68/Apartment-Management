<?php

namespace App\Http\Controllers;

use App\Models\Building;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class BuildingController extends ApiController
{
    // GET /api/buildings
    public function index(Request $request): JsonResponse
    {
        $ownerId = $request->user()->owner_id;
        
        $buildings = Building::withCount('apartments')
            ->where('owner_id', $ownerId)
            ->orderByDesc('created_at')
            ->get();

        return $this->successResponse($buildings);
    }

    // POST /api/buildings
    public function store(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'name'         => 'required|string|max:255',
            'address'      => 'nullable|string|max:500',
            'total_floors' => 'nullable|integer|min:1',
        ]);

        if ($validator->fails()) {
            return $this->errorResponse('VALIDATION_ERROR', $validator->errors()->first(), 422);
        }

        $building = Building::create([
            'owner_id'     => $request->user()->owner_id,
            'name'         => $request->name,
            'address'      => $request->address,
            'total_floors' => $request->total_floors ?? 1,
        ]);

        return $this->createdResponse($building, 'Building created successfully.');
    }

    // PUT /api/buildings/{id}
    public function update(Request $request, int $id): JsonResponse
    {
        $building = Building::findOrFail($id);

        $validator = Validator::make($request->all(), [
            'name'         => 'required|string|max:255',
            'address'      => 'nullable|string|max:500',
            'total_floors' => 'nullable|integer|min:1',
        ]);

        if ($validator->fails()) {
            return $this->errorResponse('VALIDATION_ERROR', $validator->errors()->first(), 422);
        }

        $building->update($request->only('name', 'address', 'total_floors'));

        return $this->successResponse($building, 'Building updated successfully.');
    }

    // DELETE /api/buildings/{id}
    public function destroy(int $id): JsonResponse
    {
        $building = Building::findOrFail($id);
        $building->delete();

        return $this->noContentResponse();
    }
}
