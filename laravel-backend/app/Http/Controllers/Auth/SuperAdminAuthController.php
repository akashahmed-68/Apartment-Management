<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\ApiController;
use App\Models\SuperAdmin;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;

class SuperAdminAuthController extends ApiController
{
    // -------------------------------------------------------------------------
    // POST /api/super-admin/login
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

        $admin = SuperAdmin::where('email', $request->email)->first();

        if (! $admin || ! Hash::check($request->password, $admin->password)) {
            return $this->errorResponse('INVALID_CREDENTIALS', 'The provided credentials are incorrect.', 401);
        }

        if (! $admin->is_active) {
            return $this->errorResponse('ACCOUNT_INACTIVE', 'This account has been deactivated.', 401);
        }

        // Revoke existing tokens
        $admin->tokens()->delete();

        // Issue new token with 24h expiry
        $token = $admin->createToken('super_admin_token', ['*'], now()->addHours(24))->plainTextToken;

        // Update last login timestamp
        $admin->update(['last_login_at' => now()]);

        return $this->successResponse([
            'token' => $token,
            'admin' => $this->formatAdmin($admin),
        ], 'Login successful.');
    }

    // -------------------------------------------------------------------------
    // POST /api/super-admin/logout
    // -------------------------------------------------------------------------
    public function logout(Request $request): JsonResponse
    {
        $request->user()->currentAccessToken()->delete();
        return $this->successResponse(null, 'Logged out successfully.');
    }

    // -------------------------------------------------------------------------
    // GET /api/super-admin/profile
    // -------------------------------------------------------------------------
    public function profile(Request $request): JsonResponse
    {
        return $this->successResponse($this->formatAdmin($request->user()));
    }

    private function formatAdmin(SuperAdmin $admin): array
    {
        return [
            'id'            => $admin->id,
            'name'          => $admin->name,
            'email'         => $admin->email,
            'is_active'     => $admin->is_active,
            'last_login_at' => $admin->last_login_at?->toISOString(),
            'role'          => 'super_admin',
        ];
    }
}
