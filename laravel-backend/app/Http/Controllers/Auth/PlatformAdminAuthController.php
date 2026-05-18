<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\ApiController;
use App\Models\PlatformAdmin;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;

class PlatformAdminAuthController extends ApiController
{
    // -------------------------------------------------------------------------
    // POST /api/platform-admin/login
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

        $admin = PlatformAdmin::where('email', $request->email)->first();

        if (! $admin || ! Hash::check($request->password, $admin->password)) {
            return $this->errorResponse('INVALID_CREDENTIALS', 'The provided credentials are incorrect.', 401);
        }

        if (! $admin->is_active) {
            return $this->errorResponse('ACCOUNT_INACTIVE', 'This account has been deactivated.', 401);
        }

        // Issue token with 24h expiry
        $token = $admin->createToken('platform_admin_token', ['*'], now()->addHours(24))->plainTextToken;

        // Update last login
        $admin->update(['last_login_at' => now()]);

        // Log the login action
        DB::table('activity_logs')->insert([
            'owner_id'    => null,
            'user_id'     => $admin->id,
            'action'      => 'login',
            'entity_type' => 'platform_admin',
            'entity_id'   => $admin->id,
            'event_type'  => 'auth',
            'severity'    => 'info',
            'ip_address'  => $request->ip(),
            'user_agent'  => $request->userAgent(),
            'created_at'  => now(),
            'updated_at'  => now(),
        ]);

        return $this->successResponse([
            'token' => $token,
            'admin' => $this->formatAdmin($admin),
        ], 'Login successful.');
    }

    // -------------------------------------------------------------------------
    // POST /api/platform-admin/logout
    // -------------------------------------------------------------------------
    public function logout(Request $request): JsonResponse
    {
        $request->user()->currentAccessToken()->delete();
        return $this->successResponse(null, 'Logged out successfully.');
    }

    // -------------------------------------------------------------------------
    // GET /api/platform-admin/profile
    // -------------------------------------------------------------------------
    public function profile(Request $request): JsonResponse
    {
        $admin = $request->user();
        $data  = $this->formatAdmin($admin);
        $data['permissions'] = ['view-org-data'];

        return $this->successResponse($data);
    }

    private function formatAdmin(PlatformAdmin $admin): array
    {
        return [
            'id'            => $admin->id,
            'name'          => $admin->name,
            'email'         => $admin->email,
            'is_active'     => $admin->is_active,
            'last_login_at' => $admin->last_login_at?->toISOString(),
            'role'          => 'platform_admin',
        ];
    }
}
