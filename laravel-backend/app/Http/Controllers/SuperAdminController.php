<?php

namespace App\Http\Controllers;

use App\Models\Apartment;
use App\Models\Organization;
use App\Models\Payment;
use App\Models\Plan;
use App\Models\PlatformAdmin;
use App\Models\Role;
use App\Models\SuperAdmin;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;

class SuperAdminController extends ApiController
{
    // -------------------------------------------------------------------------
    // GET /api/super-admin/stats
    // -------------------------------------------------------------------------
    public function stats(): JsonResponse
    {
        $totalOrgs   = Organization::count();
        $activeOrgs  = Organization::where('is_active', true)->count();
        $paidOrgs    = Organization::whereHas('plan', fn ($q) => $q->where('price', '>', 0))->count();
        $totalUsers  = User::count();
        $totalApts   = Apartment::count();

        $totalRevenue = Payment::where('status', 'completed')->sum('amount');
        $monthlyRevenue = Payment::where('status', 'completed')
            ->whereYear('payment_date', now()->year)
            ->whereMonth('payment_date', now()->month)
            ->sum('amount');

        return $this->successResponse([
            'total_organizations'   => $totalOrgs,
            'active_organizations'  => $activeOrgs,
            'paid_organizations'    => $paidOrgs,
            'total_users'           => $totalUsers,
            'total_apartments'      => $totalApts,
            'total_revenue'         => (float) $totalRevenue,
            'monthly_revenue'       => (float) $monthlyRevenue,
        ]);
    }

    // -------------------------------------------------------------------------
    // GET /api/super-admin/organizations
    // -------------------------------------------------------------------------
    public function organizations(Request $request): JsonResponse
    {
        $query = Organization::with('plan')
            ->withCount('users', 'apartments')
            ->withSum(['payments as total_revenue' => fn ($q) => $q->where('status', 'completed')], 'amount');

        if ($search = $request->search) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('subdomain', 'like', "%{$search}%");
            });
        }

        if ($plan = $request->plan) {
            $query->whereHas('plan', fn ($q) => $q->where('name', $plan));
        }

        $perPage = min((int) $request->get('per_page', 15), 100);
        $paginator = $query->orderByDesc('created_at')->paginate($perPage);

        return response()->json([
            'success' => true,
            'data'    => collect($paginator->items())->map(fn ($org) => [
                'id'             => $org->id,
                'name'           => $org->name,
                'subdomain'      => $org->subdomain,
                'is_active'      => $org->is_active,
                'plan'           => $org->plan?->name ?? 'Free',
                'users_count'    => $org->users_count,
                'apartments_count' => $org->apartments_count,
                'total_revenue'  => (float) ($org->total_revenue ?? 0),
                'created_at'     => $org->created_at->toISOString(),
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
    // PUT /api/super-admin/organizations/{id}/toggle
    // -------------------------------------------------------------------------
    public function toggleOrganization(int $id): JsonResponse
    {
        $org = Organization::findOrFail($id);
        $org->update(['is_active' => ! $org->is_active]);

        return $this->successResponse([
            'id'        => $org->id,
            'name'      => $org->name,
            'is_active' => $org->is_active,
        ], 'Organization status updated.');
    }

    // -------------------------------------------------------------------------
    // PUT /api/super-admin/organizations/{id}/plan
    // -------------------------------------------------------------------------
    public function updateOrganizationPlan(Request $request, int $id): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'plan' => 'required|string',
        ]);

        if ($validator->fails()) {
            return $this->errorResponse('VALIDATION_ERROR', $validator->errors()->first(), 422);
        }

        $plan = Plan::where('name', $request->plan)->first();
        if (! $plan) {
            return $this->errorResponse('NOT_FOUND', 'Plan not found.', 404);
        }

        $org = Organization::findOrFail($id);
        $org->update(['plan_id' => $plan->id]);

        return $this->successResponse([
            'id'   => $org->id,
            'name' => $org->name,
            'plan' => $plan->name,
        ], 'Organization plan updated.');
    }

    // -------------------------------------------------------------------------
    // DELETE /api/super-admin/organizations/{id}
    // -------------------------------------------------------------------------
    public function deleteOrganization(int $id): JsonResponse
    {
        $org = Organization::findOrFail($id);
        $org->delete();

        return $this->noContentResponse();
    }

    // -------------------------------------------------------------------------
    // GET /api/super-admin/users
    // -------------------------------------------------------------------------
    public function users(Request $request): JsonResponse
    {
        $query = User::with(['roles', 'organization.plan']);

        if ($search = $request->search) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('email', 'like', "%{$search}%");
            });
        }

        if ($role = $request->role) {
            $query->whereHas('roles', fn ($q) => $q->where('name', $role));
        }

        $perPage = min((int) $request->get('per_page', 15), 100);
        $paginator = $query->orderByDesc('created_at')->paginate($perPage);

        return response()->json([
            'success' => true,
            'data'    => collect($paginator->items())->map(fn ($user) => [
                'id'           => $user->id,
                'name'         => $user->name,
                'email'        => $user->email,
                'phone'        => $user->phone,
                'role'         => $user->role,
                'staff_type'   => $user->staff_type,
                'is_active'    => $user->is_active,
                'organization' => $user->organization ? [
                    'id'        => $user->organization->id,
                    'name'      => $user->organization->name,
                    'subdomain' => $user->organization->subdomain,
                    'plan'      => $user->organization->plan?->name ?? 'Free',
                ] : null,
                'created_at'   => $user->created_at->toISOString(),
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
    // PUT /api/super-admin/users/{id}/role
    // -------------------------------------------------------------------------
    public function updateUserRole(Request $request, int $id): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'role'       => 'required|in:owner,manager,resident,staff',
            'staff_type' => 'required_if:role,staff|nullable|in:technician,security,accountant',
        ]);

        if ($validator->fails()) {
            return $this->errorResponse('VALIDATION_ERROR', $validator->errors()->first(), 422);
        }

        $user = User::findOrFail($id);

        // Replace role assignment
        $role = Role::firstOrCreate(['name' => $request->role]);
        $user->roles()->sync([$role->id]);

        // Update staff_type
        $staffType = $request->role === 'staff' ? $request->staff_type : null;
        $user->update(['staff_type' => $staffType]);

        return $this->successResponse([
            'id'         => $user->id,
            'name'       => $user->name,
            'role'       => $request->role,
            'staff_type' => $staffType,
        ], 'User role updated.');
    }

    // -------------------------------------------------------------------------
    // PUT /api/super-admin/users/{id}/toggle
    // -------------------------------------------------------------------------
    public function toggleUser(int $id): JsonResponse
    {
        $user = User::findOrFail($id);
        $user->update(['is_active' => ! $user->is_active]);

        return $this->successResponse([
            'id'        => $user->id,
            'name'      => $user->name,
            'is_active' => $user->is_active,
        ], 'User status updated.');
    }

    // -------------------------------------------------------------------------
    // GET /api/super-admin/super-admins
    // -------------------------------------------------------------------------
    public function listSuperAdmins(): JsonResponse
    {
        $admins = SuperAdmin::orderByDesc('created_at')->get()->map(fn ($a) => [
            'id'            => $a->id,
            'name'          => $a->name,
            'email'         => $a->email,
            'is_active'     => $a->is_active,
            'last_login_at' => $a->last_login_at?->toISOString(),
            'created_at'    => $a->created_at->toISOString(),
        ]);

        return $this->successResponse($admins);
    }

    // -------------------------------------------------------------------------
    // POST /api/super-admin/super-admins
    // -------------------------------------------------------------------------
    public function createSuperAdmin(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'name'     => 'required|string|max:255',
            'email'    => 'required|email|unique:super_admins,email',
            'password' => 'required|string|min:8',
        ]);

        if ($validator->fails()) {
            return $this->errorResponse('VALIDATION_ERROR', $validator->errors()->first(), 422);
        }

        $admin = SuperAdmin::create([
            'name'     => $request->name,
            'email'    => $request->email,
            'password' => Hash::make($request->password),
            'is_active' => true,
        ]);

        return $this->createdResponse([
            'id'        => $admin->id,
            'name'      => $admin->name,
            'email'     => $admin->email,
            'is_active' => $admin->is_active,
        ], 'Super admin created successfully.');
    }

    // -------------------------------------------------------------------------
    // PUT /api/super-admin/super-admins/{id}/toggle
    // -------------------------------------------------------------------------
    public function toggleSuperAdmin(int $id): JsonResponse
    {
        $admin = SuperAdmin::findOrFail($id);
        $admin->update(['is_active' => ! $admin->is_active]);

        return $this->successResponse([
            'id'        => $admin->id,
            'name'      => $admin->name,
            'is_active' => $admin->is_active,
        ], 'Super admin status updated.');
    }

    // -------------------------------------------------------------------------
    // GET /api/super-admin/platform-admins
    // -------------------------------------------------------------------------
    public function listPlatformAdmins(): JsonResponse
    {
        $admins = PlatformAdmin::orderByDesc('created_at')->get()->map(fn ($a) => [
            'id'            => $a->id,
            'name'          => $a->name,
            'email'         => $a->email,
            'is_active'     => $a->is_active,
            'last_login_at' => $a->last_login_at?->toISOString(),
            'created_at'    => $a->created_at->toISOString(),
        ]);

        return $this->successResponse($admins);
    }

    // -------------------------------------------------------------------------
    // POST /api/super-admin/platform-admins
    // -------------------------------------------------------------------------
    public function createPlatformAdmin(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'name'     => 'required|string|max:255',
            'email'    => 'required|email|unique:platform_admins,email',
            'password' => 'required|string|min:8',
        ]);

        if ($validator->fails()) {
            return $this->errorResponse('VALIDATION_ERROR', $validator->errors()->first(), 422);
        }

        $admin = PlatformAdmin::create([
            'name'      => $request->name,
            'email'     => $request->email,
            'password'  => Hash::make($request->password),
            'is_active' => true,
        ]);

        return $this->createdResponse([
            'id'        => $admin->id,
            'name'      => $admin->name,
            'email'     => $admin->email,
            'is_active' => $admin->is_active,
        ], 'Platform admin created successfully.');
    }
}
