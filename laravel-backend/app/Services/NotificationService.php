<?php

namespace App\Services;

use App\Models\Invoice;
use App\Models\NotificationLog;
use App\Models\NotificationSetting;
use App\Mail\RentDueReminderMail;
use App\Mail\RentOverdueAlertMail;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

class NotificationService
{
    /**
     * Send a payment due reminder for an invoice on all enabled channels.
     */
    public function sendDueReminder(Invoice $invoice): void
    {
        $this->dispatch($invoice, 'due_reminder');
    }

    /**
     * Send an overdue payment alert for an invoice on all enabled channels.
     */
    public function sendOverdueAlert(Invoice $invoice): void
    {
        $this->dispatch($invoice, 'overdue_alert');
    }

    /**
     * Send payment confirmation notification to resident.
     */
    public function sendPaymentConfirmation(\App\Models\Payment $payment): void
    {
        $payment->load(['resident', 'apartment']);

        if (!$payment->resident) {
            Log::warning("Payment #{$payment->id} has no resident - skipping notification");
            return;
        }

        $settings = NotificationSetting::where('owner_id', $payment->owner_id)->first();

        // No settings configured — nothing to send
        if (!$settings) {
            return;
        }

        $channels = [
            'email'     => $settings->email_enabled,
            'sms'       => $settings->sms_enabled,
            'whatsapp'  => $settings->whatsapp_enabled,
        ];

        foreach ($channels as $channel => $enabled) {
            if (!$enabled) {
                continue;
            }

            $this->sendPaymentNotificationOnChannel($payment, $channel);
        }
    }

    /**
     * Send payment notification on a specific channel.
     */
    private function sendPaymentNotificationOnChannel(\App\Models\Payment $payment, string $channel): void
    {
        $resident = $payment->resident;
        $error    = null;

        try {
            match ($channel) {
                'email'    => $this->sendPaymentEmail($payment),
                'sms'      => $this->sendPaymentSms($payment),
                'whatsapp' => $this->sendPaymentWhatsApp($payment),
            };

            $status = 'sent';
        } catch (\Throwable $e) {
            $status = 'failed';
            $error  = $e->getMessage();
            Log::warning("Payment notification failed [{$channel}] payment #{$payment->id}: {$error}");
        }

        NotificationLog::create([
            'owner_id'      => $payment->owner_id,
            'resident_id'   => $payment->resident_id,
            'invoice_id'    => $payment->invoice_id,
            'channel'       => $channel,
            'type'          => 'payment_confirmation',
            'status'        => $status,
            'sent_at'       => $status === 'sent' ? now() : null,
            'error_message' => $error,
        ]);
    }

    /**
     * Send payment confirmation email.
     */
    private function sendPaymentEmail(\App\Models\Payment $payment): void
    {
        $resident = $payment->resident;

        if (!$resident?->email) {
            throw new \RuntimeException('No email address on record');
        }

        $mailable = new \App\Mail\PaymentConfirmationMail($payment);
        Mail::to($resident->email)->send($mailable);
    }

    /**
     * Send payment confirmation SMS.
     */
    private function sendPaymentSms(\App\Models\Payment $payment): void
    {
        $resident = $payment->resident;

        if (!$resident?->phone) {
            throw new \RuntimeException('No phone number on record');
        }

        $message = $this->buildPaymentSmsMessage($payment);
        $driver  = config('services.sms.driver', 'twilio');

        match ($driver) {
            'twilio' => $this->sendViaTwilioSms($resident->phone, $message),
            default  => $this->sendViaSslWireless($resident->phone, $message),
        };
    }

    /**
     * Send payment confirmation WhatsApp.
     */
    private function sendPaymentWhatsApp(\App\Models\Payment $payment): void
    {
        $resident = $payment->resident;

        if (!$resident?->phone) {
            throw new \RuntimeException('No phone number on record');
        }

        $message = $this->buildPaymentWhatsAppMessage($payment);
        $driver  = config('services.whatsapp.driver', 'twilio');

        match ($driver) {
            'twilio' => $this->sendViaTwilioWhatsApp($resident->phone, $message),
            default  => $this->sendViaMetaCloudApi($resident->phone, $message),
        };
    }

    /**
     * Build payment confirmation SMS message.
     */
    private function buildPaymentSmsMessage(\App\Models\Payment $payment): string
    {
        $resident  = $payment->resident;
        $apartment = $payment->apartment;
        $amount    = number_format($payment->amount, 2);
        $date      = $payment->payment_date ? $payment->payment_date->format('d M Y') : now()->format('d M Y');

        return "Dear {$resident->name}, your payment of BDT {$amount} for Apt {$apartment->number} has been confirmed. Payment Date: {$date}. Thank you!";
    }

    /**
     * Build payment confirmation WhatsApp message.
     */
    private function buildPaymentWhatsAppMessage(\App\Models\Payment $payment): string
    {
        $resident  = $payment->resident;
        $apartment = $payment->apartment;
        $amount    = number_format($payment->amount, 2);
        $date      = $payment->payment_date ? $payment->payment_date->format('d M Y') : now()->format('d M Y');

        return "✅ *Payment Confirmed*\n\n" .
               "Dear {$resident->name},\n\n" .
               "Your payment has been successfully confirmed!\n\n" .
               "📍 Apartment: {$apartment->number}\n" .
               "💰 Amount: BDT {$amount}\n" .
               "📅 Date: {$date}\n" .
               "💳 Method: " . ucfirst($payment->payment_method) . "\n\n" .
               "Thank you for your payment! 🙏";
    }

    /**
     * Dispatch notification on all enabled channels for the invoice's organization.
     */
    private function dispatch(Invoice $invoice, string $type): void
    {
        $invoice->load(['resident', 'apartment', 'organization']);

        $settings = NotificationSetting::where('owner_id', $invoice->owner_id)->first();

        // No settings configured — nothing to send
        if (! $settings) {
            return;
        }

        $channels = [
            'email'     => $settings->email_enabled,
            'sms'       => $settings->sms_enabled,
            'whatsapp'  => $settings->whatsapp_enabled,
        ];

        foreach ($channels as $channel => $enabled) {
            if (! $enabled) {
                continue;
            }

            $this->sendOnChannel($invoice, $channel, $type);
        }
    }

    /**
     * Send notification on a specific channel and log the result.
     */
    private function sendOnChannel(Invoice $invoice, string $channel, string $type): void
    {
        $resident = $invoice->resident;
        $error    = null;

        try {
            match ($channel) {
                'email'    => $this->sendEmail($invoice, $type),
                'sms'      => $this->sendSms($invoice, $type),
                'whatsapp' => $this->sendWhatsApp($invoice, $type),
            };

            $status = 'sent';
        } catch (\Throwable $e) {
            $status = 'failed';
            $error  = $e->getMessage();
            Log::warning("Notification failed [{$channel}][{$type}] invoice #{$invoice->id}: {$error}");
        }

        NotificationLog::create([
            'owner_id'      => $invoice->owner_id,
            'resident_id'   => $invoice->resident_id,
            'invoice_id'    => $invoice->id,
            'channel'       => $channel,
            'type'          => $type,
            'status'        => $status,
            'sent_at'       => $status === 'sent' ? now() : null,
            'error_message' => $error,
        ]);
    }

    /**
     * Send email notification.
     */
    private function sendEmail(Invoice $invoice, string $type): void
    {
        $resident = $invoice->resident;

        if (! $resident?->email) {
            throw new \RuntimeException('No email address on record');
        }

        $mailable = $type === 'due_reminder'
            ? new RentDueReminderMail($invoice)
            : new RentOverdueAlertMail($invoice);

        Mail::to($resident->email)->send($mailable);
    }

    /**
     * Send SMS notification via configured gateway.
     */
    private function sendSms(Invoice $invoice, string $type): void
    {
        $resident = $invoice->resident;

        if (! $resident?->phone) {
            throw new \RuntimeException('No phone number on record');
        }

        $message = $this->buildSmsMessage($invoice, $type);
        $driver  = config('services.sms.driver', 'twilio');

        match ($driver) {
            'twilio' => $this->sendViaTwilioSms($resident->phone, $message),
            default  => $this->sendViaSslWireless($resident->phone, $message),
        };
    }

    /**
     * Send WhatsApp notification via configured gateway.
     */
    private function sendWhatsApp(Invoice $invoice, string $type): void
    {
        $resident = $invoice->resident;

        if (! $resident?->phone) {
            throw new \RuntimeException('No phone number on record');
        }

        $message = $this->buildWhatsAppMessage($invoice, $type);
        $driver  = config('services.whatsapp.driver', 'twilio');

        match ($driver) {
            'twilio' => $this->sendViaTwilioWhatsApp($resident->phone, $message),
            default  => $this->sendViaMetaCloudApi($resident->phone, $message),
        };
    }

    private function buildSmsMessage(Invoice $invoice, string $type): string
    {
        $resident  = $invoice->resident;
        $apartment = $invoice->apartment;
        $amount    = number_format($invoice->amount, 2);
        $dueDate   = $invoice->due_date->format('d M Y');

        if ($type === 'due_reminder') {
            return __('notifications.sms_due_reminder', [
                'name'      => $resident?->name ?? 'Resident',
                'amount'    => $amount,
                'due_date'  => $dueDate,
                'apartment' => $apartment?->number ?? '',
            ]);
        }

        return __('notifications.sms_overdue_alert', [
            'name'      => $resident?->name ?? 'Resident',
            'amount'    => $amount,
            'due_date'  => $dueDate,
            'apartment' => $apartment?->number ?? '',
        ]);
    }

    private function buildWhatsAppMessage(Invoice $invoice, string $type): string
    {
        return $this->buildSmsMessage($invoice, $type); // same content, different channel
    }

    private function sendViaTwilioSms(string $phone, string $message): void
    {
        $apiKey   = config('services.sms.api_key');
        $senderId = config('services.sms.sender_id');
        $from     = config('services.sms.from');

        if (! $apiKey) {
            throw new \RuntimeException('SMS API key not configured');
        }

        // Twilio SMS via HTTP (simplified — use twilio/sdk in production)
        $client = new \GuzzleHttp\Client();
        $client->post('https://api.twilio.com/2010-04-01/Accounts/' . config('services.sms.account_sid') . '/Messages.json', [
            'auth' => [config('services.sms.account_sid'), $apiKey],
            'form_params' => [
                'From' => $from,
                'To'   => $phone,
                'Body' => $message,
            ],
        ]);
    }

    private function sendViaSslWireless(string $phone, string $message): void
    {
        $apiKey   = config('services.sms.api_key');
        $senderId = config('services.sms.sender_id');

        if (! $apiKey) {
            throw new \RuntimeException('SMS API key not configured');
        }

        $client = new \GuzzleHttp\Client();
        $client->post('https://sms.sslwireless.com/pushapi/dynamic/server.php', [
            'form_params' => [
                'api_token' => $apiKey,
                'sid'       => $senderId,
                'msisdn'    => $phone,
                'sms'       => $message,
                'csmsid'    => uniqid(),
            ],
        ]);
    }

    private function sendViaTwilioWhatsApp(string $phone, string $message): void
    {
        $apiKey = config('services.whatsapp.api_key');
        $from   = config('services.whatsapp.from');

        if (! $apiKey) {
            throw new \RuntimeException('WhatsApp API key not configured');
        }

        $client = new \GuzzleHttp\Client();
        $client->post('https://api.twilio.com/2010-04-01/Accounts/' . config('services.whatsapp.account_sid') . '/Messages.json', [
            'auth' => [config('services.whatsapp.account_sid'), $apiKey],
            'form_params' => [
                'From' => 'whatsapp:' . $from,
                'To'   => 'whatsapp:' . $phone,
                'Body' => $message,
            ],
        ]);
    }

    private function sendViaMetaCloudApi(string $phone, string $message): void
    {
        $apiKey  = config('services.whatsapp.api_key');
        $phoneId = config('services.whatsapp.phone_number_id');

        if (! $apiKey) {
            throw new \RuntimeException('WhatsApp API key not configured');
        }

        $client = new \GuzzleHttp\Client();
        $client->post("https://graph.facebook.com/v18.0/{$phoneId}/messages", [
            'headers' => ['Authorization' => "Bearer {$apiKey}", 'Content-Type' => 'application/json'],
            'json'    => [
                'messaging_product' => 'whatsapp',
                'to'                => $phone,
                'type'              => 'text',
                'text'              => ['body' => $message],
            ],
        ]);
    }
}
