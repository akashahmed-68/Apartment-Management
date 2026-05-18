<?php

namespace App\Services;

use App\Models\User;

class PermissionService
{
    /**
     * Get all permissions for a given user.
     *
     * - Staff users (staff_type set): permissions come from config/staff_permissions.php
     * - All other users (owner/manager/resident): permissions come from role_permissions table
     */
    public function getForUser(User $user): array
    {
        if ($user->staff_type) {
            return $this->getStaffPermissions($user->staff_type);
        }

        // Load roles with their permissions eagerly if not already loaded
        if (! $user->relationLoaded('roles')) {
            $user->load('roles.permissions');
        }

        return $user->roles
            ->flatMap(fn ($role) => $role->permissions->pluck('name'))
            ->unique()
            ->values()
            ->toArray();
    }

    /**
     * Get permissions for a specific staff_type from config.
     */
    public function getStaffPermissions(string $staffType): array
    {
        return config('staff_permissions.' . $staffType, []);
    }

    /**
     * Check if a user has a specific permission.
     */
    public function userHasPermission(User $user, string $permission): bool
    {
        return in_array($permission, $this->getForUser($user));
    }
}
