<?php

namespace App\Http\Controllers;

use App\Models\Role;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;

class OrgUserController extends ApiController
{
    // POST /api/users
    public function store(Request $request): JsonResponse
    {
        $authUser = $request->user();
        $authRole = $authUser->role;

        $validator = Validator::make($request->all(), [
            'name'       => 'required|string|max:255',
            'email'      => 'required|email|max:255',
            'password'   => 'required|string|min:6',
            'role'       => 'required|in:manager,staff,resident',
            'staff_type' => 'required_if:role,staff|nullable|in:technician,security,accountant',
            'phone'      => 'nullable|string|max:20',
        ]);

        if ($validator->fails()) {
            return $this->errorResponse('VALIDATION_ERROR', $validator->errors()->first(), 422);
        }

        // Role constraint: Manager cannot create another Manager
        if ($authRole === 'manager' && $request->role === 'manager') {
            return $this->errorResponse('FORBIDDEN', 'Manager cannot create another Manager.', 403);
        }

        // Manager can only create staff or resident
        if ($authRole === 'manager' && ! in_array($request->role, ['staff', 'resident'])) {
            return $this->errorResponse('FORBIDDEN', 'You do not have permission to create this role.', 403);
        }

        // Check email uniqueness
        if (User::where('email', $request->email)->exists()) {
            return $this->errorResponse('EMAIL_EXISTS', 'This email address is already registered.', 409);
        }

        $staffType = $request->role === 'staff' ? $request->staff_type : null;

        $user = User::create([
            'owner_id'   => $authUser->owner_id,
            'name'       => $request->name,
            'email'      => $request->email,
            'password'   => Hash::make($request->password),
            'phone'      => $request->phone,
            'staff_type' => $staffType,
            'is_active'  => true,
        ]);

        // Assign role
        $role = Role::firstOrCreate(['name' => $request->role]);
        $user->roles()->attach($role->id);

        return $this->createdResponse([
            'id'         => $user->id,
            'name'       => $user->name,
            'email'      => $user->email,
            'phone'      => $user->phone,
            'role'       => $request->role,
            'staff_type' => $staffType,
            'is_active'  => $user->is_active,
            'created_at' => $user->created_at->toISOString(),
        ], 'User created successfully.');
    }
}
