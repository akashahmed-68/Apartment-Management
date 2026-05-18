<?php

namespace App\Console\Commands;

use App\Models\Invoice;
use App\Models\NotificationSetting;
use App\Services\NotificationService;
use Illuminate\Console\Command;

class SendOverdueAlerts extends Command
{
    protected $signature   = 'notifications:send-overdue-alerts';
    protected $description = 'Send overdue payment alert notifications to residents';

    public function handle(NotificationService $notificationService): int
    {
        $this->info('Sending overdue payment alerts...');
        $sent = 0;

        $settings = NotificationSetting::where(function ($q) {
            $q->where('email_enabled', true)
              ->orWhere('sms_enabled', true)
              ->orWhere('whatsapp_enabled', true);
        })->get();

        foreach ($settings as $setting) {
            $targetDate = now()->subDays($setting->days_after_due)->toDateString();

            $invoices = Invoice::where('owner_id', $setting->owner_id)
                ->where('status', 'overdue')
                ->whereDate('due_date', $targetDate)
                ->with(['resident', 'apartment', 'organization'])
                ->get();

            foreach ($invoices as $invoice) {
                try {
                    $notificationService->sendOverdueAlert($invoice);
                    $sent++;
                } catch (\Throwable $e) {
                    $this->error("Failed for invoice #{$invoice->id}: {$e->getMessage()}");
                }
            }
        }

        $this->info("Done. Sent {$sent} overdue alert(s).");
        return Command::SUCCESS;
    }
}
