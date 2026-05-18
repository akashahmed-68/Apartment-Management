<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\ApiController;
use App\Models\Organization;
use App\Models\Plan;
use App\Models\Role;
use App\Models\Subscription;
use App\Models\User;
use App\Services\PermissionService;
use App\Services\SubdomainService;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;

class AuthController extends ApiController
{
    public function __construct(
        private PermissionService $permissionService,
        private SubdomainService $subdomainService,
    ) {}

    // -------------------------------------------------------------------------
    // POST /api/auth/register
    // -------------------------------------------------------------------------
    public function register(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'name'          => 'required|string|max:255',
            'email'         => 'required|email|max:255',
            'password'      => 'required|string|min:6',
            'org_name'      => 'nullable|string|max:255',
        ]);

        if ($validator->fails()) {
            return $this->errorResponse('VALIDATION_ERROR', $validator->errors()->first(), 422);
        }

        // Check email uniqueness
        if (User::where('email', $request->email)->exists()) {
            return $this->errorResponse('EMAIL_EXISTS', 'This email address is already registered.', 409);
        }

        try {
            $result = DB::transaction(function () use ($request) {
                $orgName   = $request->org_name ?? ($request->name . "'s Organization");
                $subdomain = $this->subdomainService->generate($orgName);

                // Get free plan
                $freePlan = Plan::where('price', 0)->first();

                // Create organization
                $org = Organization::create([
                    'name'             => $orgName,
                    'subdomain'        => $subdomain,
                    'plan_id'          => $freePlan?->id,
                    'is_active'        => true,
                    'min_stay_months'  => 3,
                ]);

                // Create subscription
                if ($freePlan) {
                    Subscription::create([
                        'owner_id'   => $org->id,
                        'plan_id'    => $freePlan->id,
                        'start_date' => now()->toDateString(),
                        'end_date'   => now()->addDays(30)->toDateString(),
                        'status'     => 'active',
                    ]);
                }

                // Create owner user
                $user = User::create([
                    'owner_id'  => $org->id,
                    'name'      => $request->name,
                    'email'     => $request->email,
                    'password'  => Hash::make($request->password),
                    'is_active' => true,
                ]);

                // Assign owner role
                $ownerRole = Role::firstOrCreate(['name' => 'owner']);
                $user->roles()->attach($ownerRole->id);

                // Issue Sanctum token
                $token = $user->createToken('auth_token', ['*'], now()->addHours(24))->plainTextToken;

                return compact('user', 'org', 'token', 'freePlan');
            });

            $user = $result['user']->load('roles.permissions');
            $permissions = $this->permissionService->getForUser($user);

            return $this->createdResponse([
                'token' => $result['token'],
                'user'  => $this->formatUser($user, $permissions),
                'organization' => $this->formatOrg($result['org'], $result['freePlan']),
            ], 'Registration successful.');

        } catch (\Throwable $e) {
            return $this->errorResponse('SERVER_ERROR', 'Registration failed. Please try again.', 500);
        }
    }

    // -------------------------------------------------------------------------
    // POST /api/auth/login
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

        $user = User::with(['organization', 'roles.permissions'])
            ->where('email', $request->email)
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

        // Issue new token
        $token = $user->createToken('auth_token', ['*'], now()->addHours(24))->plainTextToken;

        $permissions = $this->permissionService->getForUser($user);

        return $this->successResponse([
            'token' => $token,
            'user'  => $this->formatUser($user, $permissions),
        ], 'Login successful.');
    }

    // -------------------------------------------------------------------------
    // POST /api/auth/logout
    // -------------------------------------------------------------------------
    public function logout(Request $request): JsonResponse
    {
        $request->user()->currentAccessToken()->delete();
        return $this->successResponse(null, 'Logged out successfully.');
    }

    // -------------------------------------------------------------------------
    // GET /api/auth/profile
    // -------------------------------------------------------------------------
    public function profile(Request $request): JsonResponse
    {
        $user = $request->user()->load(['organization.plan', 'roles.permissions']);
        $permissions = $this->permissionService->getForUser($user);

        return $this->successResponse($this->formatUser($user, $permissions));
    }

    // -------------------------------------------------------------------------
    // PUT /api/auth/profile
    // -------------------------------------------------------------------------
    public function updateProfile(Request $request): JsonResponse
    {
        $user = $request->user();

        $validator = Validator::make($request->all(), [
            'name'  => 'required|string|max:255',
            'email' => 'required|email|max:255',
            'phone' => 'nullable|string|max:20',
        ]);

        if ($validator->fails()) {
            return $this->errorResponse('VALIDATION_ERROR', $validator->errors()->first(), 422);
        }

        // Check email uniqueness (excluding current user)
        if (User::where('email', $request->email)->where('id', '!=', $user->id)->exists()) {
            return $this->errorResponse('EMAIL_EXISTS', 'This email is already used by another account.', 409);
        }

        $user->update([
            'name'  => $request->name,
            'email' => $request->email,
            'phone' => $request->phone,
        ]);

        $user->load('roles.permissions');
        $permissions = $this->permissionService->getForUser($user);

        return $this->successResponse($this->formatUser($user, $permissions), 'Profile updated successfully.');
    }

    // -------------------------------------------------------------------------
    // PUT /api/auth/password
    // -------------------------------------------------------------------------
    public function changePassword(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'current_password' => 'required|string',
            'new_password'     => 'required|string|min:6|confirmed',
        ]);

        if ($validator->fails()) {
            return $this->errorResponse('VALIDATION_ERROR', $validator->errors()->first(), 422);
        }

        $user = $request->user();

        if (! Hash::check($request->current_password, $user->password)) {
            return $this->errorResponse('INVALID_PASSWORD', 'Current password is incorrect.', 400);
        }

        $user->update(['password' => Hash::make($request->new_password)]);

        return $this->successResponse(null, 'Password changed successfully.');
    }

    // -------------------------------------------------------------------------
    // PUT /api/auth/notifications (stub)
    // -------------------------------------------------------------------------
    public function updateNotificationPreferences(Request $request): JsonResponse
    {
        return $this->successResponse(null, 'Notification preferences updated.');
    }

    // -------------------------------------------------------------------------
    // POST /api/auth/forgot-password
    // -------------------------------------------------------------------------
    public function forgotPassword(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'email' => 'required|email',
        ]);

        if ($validator->fails()) {
            return $this->errorResponse('VALIDATION_ERROR', $validator->errors()->first(), 422);
        }

        $user = User::where('email', $request->email)->where('is_active', true)->first();

        if ($user) {
            // Delete any existing reset tokens for this email
            DB::table('password_resets')->where('email', $request->email)->delete();

            $token = Str::random(64);

            DB::table('password_resets')->insert([
                'email'      => $request->email,
                'token'      => Hash::make($token),
                'created_at' => now(),
            ]);

            // In production, send email with reset link containing $token
            // Mail::to($user->email)->send(new PasswordResetMail($token));
        }

        // Always return success to prevent email enumeration
        return $this->successResponse(null, 'If this email is registered, a password reset link has been sent.');
    }

    // -------------------------------------------------------------------------
    // POST /api/auth/reset-password
    // -------------------------------------------------------------------------
    public function resetPassword(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'email'    => 'required|email',
            'token'    => 'required|string',
            'password' => 'required|string|min:6|confirmed',
        ]);

        if ($validator->fails()) {
            return $this->errorResponse('VALIDATION_ERROR', $validator->errors()->first(), 422);
        }

        $record = DB::table('password_resets')
            ->where('email', $request->email)
            ->first();

        if (! $record) {
            return $this->errorResponse('INVALID_TOKEN', 'Invalid or expired password reset token.', 400);
        }

        // Check expiry (1 hour)
        if (Carbon::parse($record->created_at)->addHour()->isPast()) {
            DB::table('password_resets')->where('email', $request->email)->delete();
            return $this->errorResponse('INVALID_TOKEN', 'Password reset token has expired.', 400);
        }

        if (! Hash::check($request->token, $record->token)) {
            return $this->errorResponse('INVALID_TOKEN', 'Invalid or expired password reset token.', 400);
        }

        $user = User::where('email', $request->email)->first();

        if (! $user) {
            return $this->errorResponse('INVALID_TOKEN', 'Invalid or expired password reset token.', 400);
        }

        $user->update(['password' => Hash::make($request->password)]);

        // Delete the used token
        DB::table('password_resets')->where('email', $request->email)->delete();

        return $this->successResponse(null, 'Password has been reset successfully.');
    }

    // -------------------------------------------------------------------------
    // Helpers
    // -------------------------------------------------------------------------

    private function formatUser(User $user, array $permissions): array
    {
        return [
            'id'         => $user->id,
            'name'       => $user->name,
            'email'      => $user->email,
            'phone'      => $user->phone,
            'role'       => $user->role,
            'staff_type' => $user->staff_type,
            'is_active'  => $user->is_active,
            'owner_id'   => $user->owner_id,
            'permissions' => $permissions,
            'organization' => $user->organization ? [
                'id'        => $user->organization->id,
                'name'      => $user->organization->name,
                'subdomain' => $user->organization->subdomain,
                'is_active' => $user->organization->is_active,
                'plan'      => $user->organization->plan?->name ?? 'Free',
            ] : null,
        ];
    }

    private function formatOrg(Organization $org, ?Plan $plan): array
    {
        return [
            'id'        => $org->id,
            'name'      => $org->name,
            'subdomain' => $org->subdomain,
            'is_active' => $org->is_active,
            'plan'      => $plan?->name ?? 'Free',
        ];
    }
}
