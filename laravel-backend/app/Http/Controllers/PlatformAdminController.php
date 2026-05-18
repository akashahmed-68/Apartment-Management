<?php

namespace App\Http\Controllers;

use App\Models\Organization;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PlatformAdminController extends ApiController
{
    // -------------------------------------------------------------------------
    // GET /api/platform-admin/organizations
    // -------------------------------------------------------------------------
    public function organizations(Request $request): JsonResponse
    {
        $query = Organization::with('plan')
            ->withCount('users', 'apartments');

        if ($search = $request->search) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('subdomain', 'like', "%{$search}%");
            });
        }

        $perPage   = min((int) $request->get('per_page', 15), 100);
        $paginator = $query->orderByDesc('created_at')->paginate($perPage);

        return response()->json([
            'success' => true,
            'data'    => collect($paginator->items())->map(fn ($org) => [
                'id'               => $org->id,
                'name'             => $org->name,
                'subdomain'        => $org->subdomain,
                'is_active'        => $org->is_active,
                'plan'             => $org->plan?->name ?? 'Free',
                'users_count'      => $org->users_count,
                'apartments_count' => $org->apartments_count,
                'created_at'       => $org->created_at->toISOString(),
            ]),
            'pagination' => [
                'total'        => $paginator->total(),
                'per_page'     => $paginator->perPage(),
                'current_page' => $paginator->currentPage(),
                'last_page'    => $paginator->lastPage(),
            ],
        ]);
    }

    // -------------------------------------------------------------------------
    // GET /api/platform-admin/organizations/{id}/users
    // -------------------------------------------------------------------------
    public function organizationUsers(Request $request, int $id): JsonResponse
    {
        $org = Organization::findOrFail($id);

        $query = User::with('roles')
            ->where('owner_id', $org->id);

        $perPage   = min((int) $request->get('per_page', 15), 100);
        $paginator = $query->orderByDesc('created_at')->paginate($perPage);

        return response()->json([
            'success' => true,
            'data'    => collect($paginator->items())->map(fn ($user) => [
                'id'         => $user->id,
                'name'       => $user->name,
                'email'      => $user->email,
                'phone'      => $user->phone,
                'role'       => $user->role,
                'staff_type' => $user->staff_type,
                'is_active'  => $user->is_active,
                'created_at' => $user->created_at->toISOString(),
            ]),
            'pagination' => [
                'total'        => $paginator->total(),
                'per_page'     => $paginator->perPage(),
                'current_page' => $paginator->currentPage(),
                'last_page'    => $paginator->lastPage(),
            ],
        ]);
    }
}
