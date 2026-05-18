<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\ApiController;
use App\Models\User;
use App\Services\PermissionService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;

class StaffAuthController extends ApiController
{
    public function __construct(private PermissionService $permissionService) {}

    // -------------------------------------------------------------------------
    // POST /api/staff/login
    // -------------------------------------------------------------------------
    public function login(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'email'    => 'required|email',
            'password' => 'required|string',
        ]);

        if ($validator->fails()) {
            return $this->errorResponse('VALIDATION_ERROR', $validator->errors()->first(), 422);
        }

        // Staff users must have a staff_type set
        $user = User::with(['organization', 'roles'])
            ->where('email', $request->email)
            ->whereNotNull('staff_type')
            ->first();

        if (! $user || ! Hash::check($request->password, $user->password)) {
            return $this->errorResponse('INVALID_CREDENTIALS', 'The provided credentials are incorrect.', 401);
        }

        if (! $user->is_active) {
            return $this->errorResponse('ACCOUNT_INACTIVE', 'Your account has been deactivated.', 403);
        }

        if (! $user->organization || ! $user->organization->is_active) {
            return $this->errorResponse('TENANT_INACTIVE', 'Your organization account is inactive.', 403);
        }

        // Revoke existing tokens
        $user->tokens()->delete();

        // Issue new token with 24h expiry
        $token = $user->createToken('staff_token', ['*'], now()->addHours(24))->plainTextToken;

        // Permissions come from config/staff_permissions.php based on staff_type
        $permissions = $this->permissionService->getStaffPermissions($user->staff_type);

        return $this->successResponse([
            'token' => $token,
            'user'  => [
                'id'         => $user->id,
                'name'       => $user->name,
                'email'      => $user->email,
                'phone'      => $user->phone,
                'role'       => 'staff',
                'staff_type' => $user->staff_type,
                'is_active'  => $user->is_active,
                'owner_id'   => $user->owner_id,
                'permissions' => $permissions,
                'organization' => [
                    'id'        => $user->organization->id,
                    'name'      => $user->organization->name,
                    'subdomain' => $user->organization->subdomain,
                ],
            ],
        ], 'Login successful.');
    }

    // -------------------------------------------------------------------------
    // POST /api/staff/logout
    // -------------------------------------------------------------------------
    public function logout(Request $request): JsonResponse
    {
        $request->user()->currentAccessToken()->delete();
        return $this->successResponse(null, 'Logged out successfully.');
    }
}
