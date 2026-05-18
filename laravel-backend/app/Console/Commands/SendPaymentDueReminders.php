<?php

namespace App\Console\Commands;

use App\Models\Invoice;
use App\Models\NotificationSetting;
use App\Services\NotificationService;
use Illuminate\Console\Command;

class SendPaymentDueReminders extends Command
{
    protected $signature   = 'notifications:send-due-reminders';
    protected $description = 'Send payment due reminder notifications to residents';

    public function handle(NotificationService $notificationService): int
    {
        $this->info('Sending payment due reminders...');
        $sent = 0;

        // Get all orgs with notification settings
        $settings = NotificationSetting::where(function ($q) {
            $q->where('email_enabled', true)
              ->orWhere('sms_enabled', true)
              ->orWhere('whatsapp_enabled', true);
        })->get();

        foreach ($settings as $setting) {
            $targetDate = now()->addDays($setting->days_before_due)->toDateString();

            $invoices = Invoice::where('owner_id', $setting->owner_id)
                ->where('status', 'unpaid')
                ->whereDate('due_date', $targetDate)
                ->with(['resident', 'apartment', 'organization'])
                ->get();

            foreach ($invoices as $invoice) {
                try {
                    $notificationService->sendDueReminder($invoice);
                    $sent++;
                } catch (\Throwable $e) {
                    $this->error("Failed for invoice #{$invoice->id}: {$e->getMessage()}");
                }
            }
        }

        $this->info("Done. Sent {$sent} due reminder(s).");
        return Command::SUCCESS;
    }
}
