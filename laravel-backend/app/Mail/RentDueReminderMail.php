<?php

namespace App\Mail;

use App\Models\Invoice;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class RentDueReminderMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(public Invoice $invoice) {}

    public function envelope(): Envelope
    {
        $dueDate = $this->invoice->due_date->format('d M Y');

        return new Envelope(
            subject: __('notifications.email_due_reminder_subject', ['due_date' => $dueDate]),
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.rent-due-reminder',
        );
    }
}
