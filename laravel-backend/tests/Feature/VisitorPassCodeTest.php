<?php

namespace Tests\Feature;

use App\Services\PassCodeService;
use App\Models\Visitor;
use Tests\TestCase;

class VisitorPassCodeTest extends TestCase
{
    #[\PHPUnit\Framework\Attributes\Test]
    public function generated_pass_code_is_6_chars_uppercase_alphanumeric(): void
    {
        $service = new PassCodeService();
        $code    = $service->generate();

        $this->assertEquals(6, strlen($code));
        $this->assertMatchesRegularExpression('/^[A-Z0-9]{6}$/', $code);
    }

    #[\PHPUnit\Framework\Attributes\Test]
    public function generated_pass_codes_are_unique(): void
    {
        $service = new PassCodeService();
        $codes   = [];

        for ($i = 0; $i < 50; $i++) {
            $codes[] = $service->generate();
        }

        // All generated codes should be unique
        $this->assertEquals(count($codes), count(array_unique($codes)));
    }

    #[\PHPUnit\Framework\Attributes\Test]
    public function pre_approved_visitor_gets_pass_code(): void
    {
        ['org' => $org, 'user' => $user] = $this->createOrg();

        $this->actingAsUser($user);

        $response = $this->postJson('/api/visitors', [
            'name'        => 'John Visitor',
            'phone'       => '01700000000',
            'purpose'     => 'Meeting',
            'pre_approve' => true,
        ]);

        $response->assertStatus(201);

        $passCode = $response->json('data.pass_code');
        $this->assertNotNull($passCode);
        $this->assertEquals(6, strlen($passCode));
        $this->assertMatchesRegularExpression('/^[A-Z0-9]{6}$/', $passCode);
        $this->assertEquals('approved', $response->json('data.status'));
    }

    #[\PHPUnit\Framework\Attributes\Test]
    public function visitor_without_pre_approval_has_pending_status_and_no_pass_code(): void
    {
        ['org' => $org, 'user' => $user] = $this->createOrg();

        $this->actingAsUser($user);

        $response = $this->postJson('/api/visitors', [
            'name'    => 'Jane Visitor',
            'purpose' => 'Delivery',
        ]);

        $response->assertStatus(201);
        $this->assertEquals('pending', $response->json('data.status'));
        $this->assertNull($response->json('data.pass_code'));
    }
}
