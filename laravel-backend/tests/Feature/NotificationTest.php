<?php

namespace Tests\Feature;

use App\Models\Apartment;
use App\Models\Building;
use App\Models\Invoice;
use App\Models\Lease;
use App\Models\NotificationLog;
use App\Models\NotificationSetting;
use App\Models\Resident;
use App\Services\NotificationService;
use Illuminate\Support\Facades\Mail;
use Tests\TestCase;

class NotificationTest extends TestCase
{
    private function setupInvoice(array $orgData, ?string $residentEmail = 'resident@test.com', ?string $residentPhone = '01700000000'): Invoice
    {
        ['org' => $org] = $orgData;

        $building  = Building::create(['owner_id' => $org->id, 'name' => 'Test Building']);
        $apartment = Apartment::create([
            'owner_id'    => $org->id,
            'building_id' => $building->id,
            'number'      => '101',
            'floor'       => 1,
            'rent_amount' => 8000,
            'status'      => 'occupied',
        ]);

        $resident = Resident::create([
            'owner_id'     => $org->id,
            'apartment_id' => $apartment->id,
            'name'         => 'Test Resident',
            'email'        => $residentEmail,
            'phone'        => $residentPhone,
            'is_active'    => true,
        ]);

        $lease = Lease::create([
            'owner_id'     => $org->id,
            'resident_id'  => $resident->id,
            'apartment_id' => $apartment->id,
            'rent_amount'  => 8000,
            'start_date'   => now()->subMonths(1)->toDateString(),
            'end_date'     => now()->addMonths(11)->toDateString(),
            'status'       => 'active',
        ]);

        return Invoice::create([
            'owner_id'     => $org->id,
            'resident_id'  => $resident->id,
            'apartment_id' => $apartment->id,
            'lease_id'     => $lease->id,
            'amount'       => 8000,
            'status'       => 'unpaid',
            'due_date'     => now()->addDays(3)->toDateString(),
        ]);
    }

    #[\PHPUnit\Framework\Attributes\Test]
    public function email_notification_is_sent_and_logged_when_email_enabled(): void
    {
        Mail::fake();

        $orgData = $this->createOrg();
        $invoice = $this->setupInvoice($orgData);

        NotificationSetting::create([
            'owner_id'       => $orgData['org']->id,
            'email_enabled'  => true,
            'sms_enabled'    => false,
            'whatsapp_enabled' => false,
            'days_before_due' => 3,
            'days_after_due'  => 1,
        ]);

        $service = app(NotificationService::class);
        $service->sendDueReminder($invoice);

        Mail::assertSent(\App\Mail\RentDueReminderMail::class);

        $this->assertDatabaseHas('notification_logs', [
            'invoice_id' => $invoice->id,
            'channel'    => 'email',
            'type'       => 'due_reminder',
            'status'     => 'sent',
        ]);
    }

    #[\PHPUnit\Framework\Attributes\Test]
    public function disabled_channel_is_not_triggered(): void
    {
        Mail::fake();

        $orgData = $this->createOrg();
        $invoice = $this->setupInvoice($orgData);

        // All channels disabled
        NotificationSetting::create([
            'owner_id'         => $orgData['org']->id,
            'email_enabled'    => false,
            'sms_enabled'      => false,
            'whatsapp_enabled' => false,
            'days_before_due'  => 3,
            'days_after_due'   => 1,
        ]);

        $service = app(NotificationService::class);
        $service->sendDueReminder($invoice);

        Mail::assertNothingSent();
        $this->assertDatabaseCount('notification_logs', 0);
    }

    #[\PHPUnit\Framework\Attributes\Test]
    public function missing_email_logs_failure_for_email_channel(): void
    {
        Mail::fake();

        $orgData = $this->createOrg();
        // Resident with no email
        $invoice = $this->setupInvoice($orgData, residentEmail: null, residentPhone: '01700000000');

        NotificationSetting::create([
            'owner_id'         => $orgData['org']->id,
            'email_enabled'    => true,
            'sms_enabled'      => false,
            'whatsapp_enabled' => false,
            'days_before_due'  => 3,
            'days_after_due'   => 1,
        ]);

        $service = app(NotificationService::class);
        $service->sendDueReminder($invoice);

        Mail::assertNothingSent();

        $this->assertDatabaseHas('notification_logs', [
            'invoice_id'    => $invoice->id,
            'channel'       => 'email',
            'status'        => 'failed',
            'error_message' => 'No email address on record',
        ]);
    }

    #[\PHPUnit\Framework\Attributes\Test]
    public function missing_phone_logs_failure_for_sms_channel(): void
    {
        Mail::fake();

        $orgData = $this->createOrg();
        // Resident with no phone
        $invoice = $this->setupInvoice($orgData, residentEmail: 'resident@test.com', residentPhone: null);

        NotificationSetting::create([
            'owner_id'         => $orgData['org']->id,
            'email_enabled'    => false,
            'sms_enabled'      => true,
            'whatsapp_enabled' => false,
            'days_before_due'  => 3,
            'days_after_due'   => 1,
        ]);

        $service = app(NotificationService::class);
        $service->sendDueReminder($invoice);

        $this->assertDatabaseHas('notification_logs', [
            'invoice_id'    => $invoice->id,
            'channel'       => 'sms',
            'status'        => 'failed',
            'error_message' => 'No phone number on record',
        ]);
    }

    #[\PHPUnit\Framework\Attributes\Test]
    public function manual_send_reminder_endpoint_triggers_notification(): void
    {
        Mail::fake();

        $orgData = $this->createOrg();
        $invoice = $this->setupInvoice($orgData);

        NotificationSetting::create([
            'owner_id'         => $orgData['org']->id,
            'email_enabled'    => true,
            'sms_enabled'      => false,
            'whatsapp_enabled' => false,
            'days_before_due'  => 3,
            'days_after_due'   => 1,
        ]);

        $this->actingAsUser($orgData['user']);

        $response = $this->postJson("/api/invoices/{$invoice->id}/send-reminder");
        $response->assertOk();

        Mail::assertSent(\App\Mail\RentDueReminderMail::class);
    }

    #[\PHPUnit\Framework\Attributes\Test]
    public function no_notification_sent_when_no_settings_configured(): void
    {
        Mail::fake();

        $orgData = $this->createOrg();
        $invoice = $this->setupInvoice($orgData);

        // No NotificationSetting record for this org

        $service = app(NotificationService::class);
        $service->sendDueReminder($invoice);

        Mail::assertNothingSent();
        $this->assertDatabaseCount('notification_logs', 0);
    }
}
