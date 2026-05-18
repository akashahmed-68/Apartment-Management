<?php

namespace Tests\Feature;

use App\Models\Organization;
use App\Models\Plan;
use App\Models\Role;
use App\Models\User;
use Tests\TestCase;

class AuthenticationTest extends TestCase
{
    #[\PHPUnit\Framework\Attributes\Test]
    public function valid_login_returns_token_and_user(): void
    {
        ['user' => $user] = $this->createOrg();

        $response = $this->postJson('/api/auth/login', [
            'email'    => $user->email,
            'password' => 'password',
        ]);

        $response->assertOk()
            ->assertJsonStructure([
                'success',
                'data' => [
                    'token',
                    'user' => ['id', 'name', 'email', 'role', 'permissions'],
                ],
            ]);

        $this->assertNotEmpty($response->json('data.token'));
    }

    #[\PHPUnit\Framework\Attributes\Test]
    public function invalid_credentials_return_401(): void
    {
        ['user' => $user] = $this->createOrg();

        $this->postJson('/api/auth/login', [
            'email'    => $user->email,
            'password' => 'wrong-password',
        ])->assertStatus(401)
          ->assertJson(['error_code' => 'INVALID_CREDENTIALS']);
    }

    #[\PHPUnit\Framework\Attributes\Test]
    public function inactive_organization_returns_403(): void
    {
        ['org' => $org, 'user' => $user] = $this->createOrg();
        $org->update(['is_active' => false]);

        $this->postJson('/api/auth/login', [
            'email'    => $user->email,
            'password' => 'password',
        ])->assertStatus(403)
          ->assertJson(['error_code' => 'TENANT_INACTIVE']);
    }

    #[\PHPUnit\Framework\Attributes\Test]
    public function unauthenticated_request_returns_401(): void
    {
        $this->getJson('/api/auth/profile')->assertStatus(401);
    }

    #[\PHPUnit\Framework\Attributes\Test]
    public function logout_deletes_token(): void
    {
        ['user' => $user] = $this->createOrg();

        // Login to get a real token
        $loginResponse = $this->postJson('/api/auth/login', [
            'email'    => $user->email,
            'password' => 'password',
        ]);

        $token = $loginResponse->json('data.token');

        // Logout with the token
        $this->withToken($token)
            ->postJson('/api/auth/logout')
            ->assertOk();

        // The personal_access_tokens table should have no tokens for this user
        $this->assertDatabaseCount('personal_access_tokens', 0);
    }

    #[\PHPUnit\Framework\Attributes\Test]
    public function registration_creates_org_and_returns_token(): void
    {
        Plan::firstOrCreate(['name' => 'Free'], ['price' => 0, 'duration_days' => 30]);

        $response = $this->postJson('/api/auth/register', [
            'name'     => 'John Owner',
            'email'    => 'john@example.com',
            'password' => 'password123',
        ]);

        $response->assertStatus(201)
            ->assertJsonStructure([
                'data' => ['token', 'user', 'organization'],
            ]);

        $this->assertDatabaseHas('users', ['email' => 'john@example.com']);
        $this->assertDatabaseHas('owners', ['name' => "John Owner's Organization"]);
    }

    #[\PHPUnit\Framework\Attributes\Test]
    public function duplicate_email_registration_returns_409(): void
    {
        Plan::firstOrCreate(['name' => 'Free'], ['price' => 0, 'duration_days' => 30]);
        ['user' => $user] = $this->createOrg();

        $this->postJson('/api/auth/register', [
            'name'     => 'Another User',
            'email'    => $user->email,
            'password' => 'password123',
        ])->assertStatus(409)
          ->assertJson(['error_code' => 'EMAIL_EXISTS']);
    }
}
