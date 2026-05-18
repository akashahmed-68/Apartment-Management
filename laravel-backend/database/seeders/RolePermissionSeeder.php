<?php

namespace Database\Seeders;

use App\Models\Permission;
use App\Models\Role;
use Illuminate\Database\Seeder;

class RolePermissionSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Define all permissions
        $permissions = [
            'view-apartments',
            'manage-apartments',
            'manage-tenants',
            'view-payments',
            'manage-rent',
            'view-reports',
            'billing-access',
            'submit-complaint',
            'manage-complaints',
            'manage-maintenance',
            'manage-buildings',
            'manage-visitors',
            'view-notifications',
            'manage-users',
            'manage-staff',
            'manage-expenses',
        ];

        // Create permissions if they don't exist
        foreach ($permissions as $permissionName) {
            Permission::firstOrCreate(['name' => $permissionName]);
        }

        // Define roles and their permissions
        $rolePermissions = [
            'owner' => [
                'view-apartments',
                'manage-apartments',
                'manage-tenants',
                'view-payments',
                'manage-rent',
                'view-reports',
                'billing-access',
                'submit-complaint',
                'manage-complaints',
                'manage-maintenance',
                'manage-buildings',
                'manage-visitors',
                'view-notifications',
                'manage-users',
                'manage-staff',
                'manage-expenses',
            ],
            'manager' => [
                'view-apartments',
                'manage-apartments',
                'manage-tenants',
                'view-payments',
                'manage-rent',
                'view-reports',
                'manage-complaints',
                'manage-maintenance',
                'manage-buildings',
                'manage-visitors',
                'view-notifications',
                'manage-staff',
                'manage-expenses',
            ],
            'resident' => [
                'view-apartments',
                'view-payments',
                'submit-complaint',
                'view-notifications',
            ],
            'staff' => [
                'submit-complaint',
                'view-notifications',
            ],
        ];

        // Assign permissions to roles
        foreach ($rolePermissions as $roleName => $permissionNames) {
            $role = Role::firstOrCreate(['name' => $roleName]);
            
            $permissionIds = Permission::whereIn('name', $permissionNames)->pluck('id');
            
            // Sync permissions (removes old ones, adds new ones)
            $role->permissions()->sync($permissionIds);
        }

        $this->command->info('Roles and permissions seeded successfully!');
    }
}

