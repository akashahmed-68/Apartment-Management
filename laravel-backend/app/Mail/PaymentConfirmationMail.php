<?php

namespace App\Mail;

use App\Models\Payment;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;

class PaymentConfirmationMail extends Mailable
{
    use Queueable, SerializesModels;

    public Payment $payment;

    public function __construct(Payment $payment)
    {
        $this->payment = $payment;
    }

    public function build()
    {
        $payment = $this->payment;
        $resident = $payment->resident;
        $apartment = $payment->apartment;
        $amount = number_format($payment->amount, 2);
        $date = $payment->payment_date ? $payment->payment_date->format('d M Y') : now()->format('d M Y');

        return $this->subject('Payment Confirmation - Apartment ' . $apartment->number)
            ->view('emails.payment-confirmation')
            ->with([
                'residentName' => $resident->name,
                'apartmentNumber' => $apartment->number,
                'amount' => $amount,
                'paymentDate' => $date,
                'paymentMethod' => ucfirst(str_replace('_', ' ', $payment->payment_method)),
                'transactionId' => $payment->transaction_id,
            ]);
    }
}
