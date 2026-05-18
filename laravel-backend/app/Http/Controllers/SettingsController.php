<?php

namespace App\Http\Controllers;

use App\Models\Organization;
use App\Services\SubdomainService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class SettingsController extends ApiController
{
    public function __construct(private SubdomainService $subdomainService) {}

    // GET /api/settings/lease-policy
    public function getLeasePolicy(Request $request): JsonResponse
    {
        $org = $request->user()->organization;
        return $this->successResponse([
            'min_stay_months' => $org->min_stay_months,
        ]);
    }

    // POST /api/settings/lease-policy
    public function setLeasePolicy(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'min_stay_months' => 'required|integer|min:1|max:24',
        ]);

        if ($validator->fails()) {
            return $this->errorResponse('VALIDATION_ERROR', $validator->errors()->first(), 422);
        }

        $org = $request->user()->organization;
        $org->update(['min_stay_months' => $request->min_stay_months]);

        return $this->successResponse([
            'min_stay_months' => $org->min_stay_months,
        ], 'Lease policy updated successfully.');
    }

    // PUT /api/tenant/settings
    public function updateOrgSettings(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'name'      => 'nullable|string|max:255',
            'subdomain' => 'nullable|string|max:100',
        ]);

        if ($validator->fails()) {
            return $this->errorResponse('VALIDATION_ERROR', $validator->errors()->first(), 422);
        }

        $org = $request->user()->organization;

        // Check subdomain uniqueness if changing
        if ($request->subdomain && $request->subdomain !== $org->subdomain) {
            if (Organization::where('subdomain', $request->subdomain)
                ->where('id', '!=', $org->id)
                ->exists()) {
                return $this->errorResponse('SUBDOMAIN_TAKEN', 'This subdomain is already in use.', 409);
            }
        }

        $org->update(array_filter([
            'name'      => $request->name,
            'subdomain' => $request->subdomain,
        ]));

        return $this->successResponse([
            'id'        => $org->id,
            'name'      => $org->name,
            'subdomain' => $org->subdomain,
            'is_active' => $org->is_active,
        ], 'Organization settings updated.');
    }
}
