<?php

namespace Tests;

use App\Models\Organization;
use App\Models\Plan;
use App\Models\Role;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Foundation\Testing\TestCase as BaseTestCase;
use Laravel\Sanctum\Sanctum;

abstract class TestCase extends BaseTestCase
{
    use RefreshDatabase;

    /**
     * Create a complete organization with an owner user and return both.
     */
    protected function createOrg(string $name = 'Test Org'): array
    {
        $plan = Plan::firstOrCreate(['name' => 'Free'], ['price' => 0, 'duration_days' => 30]);

        $org = Organization::create([
            'name'            => $name,
            'subdomain'       => strtolower(str_replace(' ', '-', $name)) . '-' . rand(1000, 9999),
            'plan_id'         => $plan->id,
            'is_active'       => true,
            'min_stay_months' => 3,
        ]);

        $ownerRole = Role::firstOrCreate(['name' => 'owner']);

        $user = User::create([
            'owner_id'  => $org->id,
            'name'      => 'Owner User',
            'email'     => 'owner-' . $org->id . '@test.com',
            'password'  => bcrypt('password'),
            'is_active' => true,
        ]);

        $user->roles()->attach($ownerRole->id);

        return ['org' => $org, 'user' => $user];
    }

    /**
     * Authenticate as a user via Sanctum.
     */
    protected function actingAsUser(User $user): static
    {
        Sanctum::actingAs($user, ['*']);
        return $this;
    }
}
