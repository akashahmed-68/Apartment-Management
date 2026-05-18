<?php

namespace Tests\Feature;

use App\Models\Role;
use App\Models\User;
use Tests\TestCase;

class StaffPermissionTest extends TestCase
{
    private function createStaffUser(string $staffType): array
    {
        ['org' => $org] = $this->createOrg("Staff Org {$staffType}");

        $staffRole = Role::firstOrCreate(['name' => 'staff']);

        $user = User::create([
            'owner_id'   => $org->id,
            'name'       => ucfirst($staffType) . ' Staff',
            'email'      => "{$staffType}@test.com",
            'password'   => bcrypt('password'),
            'staff_type' => $staffType,
            'is_active'  => true,
        ]);

        $user->roles()->attach($staffRole->id);

        return ['org' => $org, 'user' => $user];
    }

    #[\PHPUnit\Framework\Attributes\Test]
    public function security_staff_can_login_via_staff_endpoint(): void
    {
        $this->createStaffUser('security');

        $response = $this->postJson('/api/staff/login', [
            'email'    => 'security@test.com',
            'password' => 'password',
        ]);

        $response->assertOk()
            ->assertJsonPath('data.user.staff_type', 'security')
            ->assertJsonPath('data.user.permissions', ['manage-visitors', 'view-notifications']);
    }

    #[\PHPUnit\Framework\Attributes\Test]
    public function technician_staff_gets_correct_permissions(): void
    {
        $this->createStaffUser('technician');

        $response = $this->postJson('/api/staff/login', [
            'email'    => 'technician@test.com',
            'password' => 'password',
        ]);

        $response->assertOk();
        $permissions = $response->json('data.user.permissions');

        $this->assertContains('manage-complaints', $permissions);
        $this->assertContains('manage-maintenance', $permissions);
        $this->assertContains('submit-complaint', $permissions);
        $this->assertNotContains('manage-visitors', $permissions);
        $this->assertNotContains('manage-payments', $permissions);
    }

    #[\PHPUnit\Framework\Attributes\Test]
    public function accountant_staff_gets_correct_permissions(): void
    {
        $this->createStaffUser('accountant');

        $response = $this->postJson('/api/staff/login', [
            'email'    => 'accountant@test.com',
            'password' => 'password',
        ]);

        $response->assertOk();
        $permissions = $response->json('data.user.permissions');

        $this->assertContains('view-payments', $permissions);
        $this->assertContains('manage-expenses', $permissions);
        $this->assertNotContains('manage-visitors', $permissions);
        $this->assertNotContains('manage-complaints', $permissions);
    }

    #[\PHPUnit\Framework\Attributes\Test]
    public function non_staff_user_cannot_login_via_staff_endpoint(): void
    {
        ['user' => $owner] = $this->createOrg('Owner Org');

        $this->postJson('/api/staff/login', [
            'email'    => $owner->email,
            'password' => 'password',
        ])->assertStatus(401);
    }
}
