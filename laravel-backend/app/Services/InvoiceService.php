<?php

namespace App\Services;

use App\Models\Invoice;
use App\Models\Lease;
use App\Models\Organization;
use App\Models\Payment;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;

class InvoiceService
{
    /**
     * Bulk generate invoices for all active leases in a given month.
     * Skips leases that already have an invoice for that month.
     *
     * @param  string  $month  Format: YYYY-MM
     * @param  int     $dueDay Day of month for due date
     * @return int Number of invoices generated
     */
    public function generateMonthly(Organization $org, string $month, int $dueDay): int
    {
        [$year, $monthNum] = explode('-', $month);
        $dueDate = Carbon::createFromDate($year, $monthNum, min($dueDay, Carbon::createFromDate($year, $monthNum, 1)->daysInMonth));

        // Get all active leases for this org whose date range covers the due date
        $leases = Lease::where('owner_id', $org->id)
            ->where('status', 'active')
            ->where('start_date', '<=', $dueDate->toDateString())
            ->where('end_date', '>=', $dueDate->toDateString())
            ->get();

        $generated = 0;

        foreach ($leases as $lease) {
            // Skip if invoice already exists for this lease + month
            $exists = Invoice::where('owner_id', $org->id)
                ->where('lease_id', $lease->id)
                ->whereYear('due_date', $year)
                ->whereMonth('due_date', $monthNum)
                ->exists();

            if ($exists) {
                continue;
            }

            Invoice::create([
                'owner_id'     => $org->id,
                'resident_id'  => $lease->resident_id,
                'apartment_id' => $lease->apartment_id,
                'lease_id'     => $lease->id,
                'amount'       => $lease->rent_amount,
                'status'       => 'unpaid',
                'due_date'     => $dueDate->toDateString(),
            ]);

            $generated++;
        }

        return $generated;
    }

    /**
     * Mark all unpaid invoices past their due date as overdue.
     * Returns count of updated invoices.
     */
    public function markOverdue(Organization $org): int
    {
        return Invoice::where('owner_id', $org->id)
            ->where('status', 'unpaid')
            ->where('due_date', '<', now()->toDateString())
            ->update(['status' => 'overdue']);
    }

    /**
     * Mark an invoice as paid and create a corresponding payment record.
     */
    public function markPaid(Invoice $invoice, array $paymentData): Payment
    {
        return DB::transaction(function () use ($invoice, $paymentData) {
            $invoice->update([
                'status'  => 'paid',
                'paid_at' => now(),
            ]);

            return Payment::create([
                'owner_id'       => $invoice->owner_id,
                'apartment_id'   => $invoice->apartment_id,
                'resident_id'    => $invoice->resident_id,
                'lease_id'       => $invoice->lease_id,
                'invoice_id'     => $invoice->id,
                'amount'         => $invoice->amount,
                'late_fee'       => 0,
                'payment_method' => $paymentData['payment_method'] ?? 'cash',
                'status'         => 'completed',
                'payment_date'   => $paymentData['paid_date'] ?? now()->toDateString(),
                'transaction_id' => $paymentData['transaction_id'] ?? null,
            ]);
        });
    }
}
