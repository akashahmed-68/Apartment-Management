<?php

namespace App\Http\Controllers;

use App\Models\Invoice;
use App\Services\InvoiceService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class InvoiceController extends ApiController
{
    public function __construct(private InvoiceService $invoiceService) {}

    // GET /api/invoices
    public function index(Request $request): JsonResponse
    {
        $ownerId = $request->user()->owner_id;
        
        $query = Invoice::with(['resident', 'apartment'])
            ->where('owner_id', $ownerId);

        if ($status = $request->status) {
            $query->where('status', $status);
        }

        if ($month = $request->month) {
            [$year, $monthNum] = explode('-', $month);
            $query->whereYear('due_date', $year)->whereMonth('due_date', $monthNum);
        }

        if ($search = $request->search) {
            $query->where(function ($q) use ($search) {
                $q->whereHas('resident', fn ($rq) => $rq->where('name', 'like', "%{$search}%"))
                  ->orWhereHas('apartment', fn ($aq) => $aq->where('number', 'like', "%{$search}%"));
            });
        }

        return $this->paginatedResponse($query->orderByDesc('created_at'));
    }

    // POST /api/invoices/generate
    public function generate(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'month'   => 'required|date_format:Y-m',
            'due_day' => 'required|integer|min:1|max:31',
        ]);

        if ($validator->fails()) {
            return $this->errorResponse('VALIDATION_ERROR', $validator->errors()->first(), 422);
        }

        $org       = $request->user()->organization;
        $generated = $this->invoiceService->generateMonthly($org, $request->month, $request->due_day);

        return $this->successResponse(['generated' => $generated], "Generated {$generated} invoices.");
    }

    // GET /api/invoices/summary
    public function summary(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'month' => 'required|date_format:Y-m',
        ]);

        if ($validator->fails()) {
            return $this->errorResponse('VALIDATION_ERROR', $validator->errors()->first(), 422);
        }

        [$year, $monthNum] = explode('-', $request->month);
        $ownerId = $request->user()->owner_id;

        $invoices = Invoice::where('owner_id', $ownerId)
            ->whereYear('due_date', $year)
            ->whereMonth('due_date', $monthNum)
            ->get();

        $total     = $invoices->count();
        $paid      = $invoices->where('status', 'paid')->count();
        $unpaid    = $invoices->where('status', 'unpaid')->count();
        $overdue   = $invoices->where('status', 'overdue')->count();
        $billed    = $invoices->sum('amount');
        $collected = $invoices->where('status', 'paid')->sum('amount');

        return $this->successResponse([
            'total'          => $total,
            'paid'           => $paid,
            'unpaid'         => $unpaid,
            'overdue'        => $overdue,
            'total_billed'   => (float) $billed,
            'total_collected' => (float) $collected,
        ]);
    }

    // POST /api/invoices/mark-overdue
    public function markOverdue(Request $request): JsonResponse
    {
        $org     = $request->user()->organization;
        $updated = $this->invoiceService->markOverdue($org);

        return $this->successResponse(['updated' => $updated], "Marked {$updated} invoices as overdue.");
    }

    // POST /api/invoices/{id}/mark-paid
    public function markPaid(Request $request, int $id): JsonResponse
    {
        $invoice = Invoice::findOrFail($id);

        $validator = Validator::make($request->all(), [
            'payment_method' => 'required|in:cash,card,bank_transfer,bkash,nagad,rocket',
            'transaction_id' => 'nullable|string|max:255',
            'paid_date'      => 'nullable|date',
        ]);

        if ($validator->fails()) {
            return $this->errorResponse('VALIDATION_ERROR', $validator->errors()->first(), 422);
        }

        $payment = $this->invoiceService->markPaid($invoice, $request->only('payment_method', 'transaction_id', 'paid_date'));

        return $this->successResponse([
            'invoice' => $invoice->fresh(),
            'payment' => $payment,
        ], 'Invoice marked as paid.');
    }

    // PUT /api/invoices/{id}/status
    public function updateStatus(Request $request, int $id): JsonResponse
    {
        $invoice = Invoice::findOrFail($id);

        $validator = Validator::make($request->all(), [
            'status' => 'required|in:unpaid,paid,overdue,cancelled',
        ]);

        if ($validator->fails()) {
            return $this->errorResponse('VALIDATION_ERROR', $validator->errors()->first(), 422);
        }

        $invoice->update(['status' => $request->status]);

        return $this->successResponse($invoice, 'Invoice status updated.');
    }

    // DELETE /api/invoices/{id}
    public function destroy(int $id): JsonResponse
    {
        $invoice = Invoice::findOrFail($id);

        if ($invoice->status === 'paid') {
            return $this->errorResponse('CANNOT_DELETE', 'Cannot delete a paid invoice.', 409);
        }

        $invoice->delete();
        return $this->noContentResponse();
    }

    // POST /api/invoices/{id}/send-reminder
    public function sendReminder(Request $request, int $id): JsonResponse
    {
        $invoice = Invoice::with(['resident', 'apartment'])->findOrFail($id);

        // Delegate to NotificationService (will be implemented in Task 25)
        $notificationService = app(\App\Services\NotificationService::class);
        $notificationService->sendDueReminder($invoice);

        return $this->successResponse(null, 'Payment reminder sent successfully.');
    }

    // GET /api/invoices/{id}/download
    public function download(int $id)
    {
        $invoice = Invoice::with(['resident', 'apartment.building', 'lease'])->findOrFail($id);
        $org = $invoice->organization;

        // Generate HTML for the invoice
        $html = $this->generateInvoiceHTML($invoice, $org);

        // Return HTML response with print-friendly headers
        return response($html, 200)
            ->header('Content-Type', 'text/html')
            ->header('Content-Disposition', 'inline; filename="invoice-' . $invoice->id . '.html"');
    }

    private function generateInvoiceHTML(Invoice $invoice, $org): string
    {
        $dueDate = date('F d, Y', strtotime($invoice->due_date));
        $issueDate = date('F d, Y', strtotime($invoice->created_at));
        $paidDate = $invoice->paid_at ? date('F d, Y', strtotime($invoice->paid_at)) : null;
        
        $statusColors = [
            'paid' => '#22c55e',
            'unpaid' => '#f59e0b',
            'overdue' => '#ef4444',
            'cancelled' => '#6b7280',
        ];
        $statusColor = $statusColors[$invoice->status] ?? '#6b7280';

        return <<<HTML
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>Invoice #{$invoice->id}</title>
    <style>
        @media print {
            .no-print { display: none !important; }
            body { margin: 0; }
        }
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            line-height: 1.6;
            color: #1e293b;
            background: #f8fafc;
            padding: 20px;
        }
        .invoice-container {
            max-width: 800px;
            margin: 0 auto;
            background: white;
            border-radius: 12px;
            box-shadow: 0 4px 6px rgba(0,0,0,0.1);
            overflow: hidden;
        }
        .invoice-header {
            background: linear-gradient(135deg, #6366f1, #8b5cf6);
            color: white;
            padding: 40px;
        }
        .invoice-header h1 {
            font-size: 32px;
            margin-bottom: 8px;
        }
        .invoice-header p {
            opacity: 0.9;
            font-size: 14px;
        }
        .invoice-body {
            padding: 40px;
        }
        .invoice-info {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 30px;
            margin-bottom: 40px;
        }
        .info-section h3 {
            font-size: 12px;
            text-transform: uppercase;
            color: #64748b;
            margin-bottom: 12px;
            letter-spacing: 0.5px;
        }
        .info-section p {
            margin: 4px 0;
            font-size: 14px;
        }
        .info-section strong {
            font-weight: 600;
            color: #0f172a;
        }
        .invoice-details {
            background: #f8fafc;
            border-radius: 8px;
            padding: 20px;
            margin-bottom: 30px;
        }
        .detail-row {
            display: flex;
            justify-content: space-between;
            padding: 12px 0;
            border-bottom: 1px solid #e2e8f0;
        }
        .detail-row:last-child {
            border-bottom: none;
        }
        .detail-label {
            color: #64748b;
            font-size: 14px;
        }
        .detail-value {
            font-weight: 600;
            font-size: 14px;
        }
        .total-row {
            background: white;
            border-radius: 8px;
            padding: 20px;
            margin-top: 20px;
        }
        .total-row .detail-label {
            font-size: 16px;
            font-weight: 600;
            color: #0f172a;
        }
        .total-row .detail-value {
            font-size: 24px;
            font-weight: 700;
            color: #6366f1;
        }
        .status-badge {
            display: inline-block;
            padding: 6px 16px;
            border-radius: 20px;
            font-size: 12px;
            font-weight: 600;
            text-transform: uppercase;
            background: {$statusColor}20;
            color: {$statusColor};
        }
        .footer {
            text-align: center;
            padding: 30px;
            border-top: 1px solid #e2e8f0;
            color: #64748b;
            font-size: 13px;
        }
        .print-button {
            position: fixed;
            top: 20px;
            right: 20px;
            background: #6366f1;
            color: white;
            border: none;
            padding: 12px 24px;
            border-radius: 8px;
            font-weight: 600;
            cursor: pointer;
            box-shadow: 0 4px 6px rgba(99, 102, 241, 0.3);
        }
        .print-button:hover {
            background: #4f46e5;
        }
    </style>
</head>
<body>
    <button class="print-button no-print" onclick="window.print()">🖨️ Print Invoice</button>
    
    <div class="invoice-container">
        <div class="invoice-header">
            <h1>{$org->name}</h1>
            <p>Rent Invoice</p>
        </div>
        
        <div class="invoice-body">
            <div class="invoice-info">
                <div class="info-section">
                    <h3>Invoice To</h3>
                    <p><strong>{$invoice->resident->name}</strong></p>
                    <p>{$invoice->resident->email}</p>
                    <p>{$invoice->resident->phone}</p>
                    <p style="margin-top: 12px;">
                        <strong>Apartment:</strong> {$invoice->apartment->number}<br>
                        {$invoice->apartment->building->name}
                    </p>
                </div>
                
                <div class="info-section" style="text-align: right;">
                    <h3>Invoice Details</h3>
                    <p><strong>Invoice #:</strong> {$invoice->id}</p>
                    <p><strong>Issue Date:</strong> {$issueDate}</p>
                    <p><strong>Due Date:</strong> {$dueDate}</p>
                    <p style="margin-top: 12px;">
                        <span class="status-badge">{$invoice->status}</span>
                    </p>
                </div>
            </div>
            
            <div class="invoice-details">
                <div class="detail-row">
                    <span class="detail-label">Description</span>
                    <span class="detail-value">Monthly Rent</span>
                </div>
                <div class="detail-row">
                    <span class="detail-label">Period</span>
                    <span class="detail-value">{$dueDate}</span>
                </div>
                <div class="detail-row">
                    <span class="detail-label">Rent Amount</span>
                    <span class="detail-value">৳ {$invoice->amount}</span>
                </div>
            </div>
            
            <div class="total-row">
                <div class="detail-row">
                    <span class="detail-label">Total Amount Due</span>
                    <span class="detail-value">৳ {$invoice->amount}</span>
                </div>
            </div>
            
            " . ($paidDate ? "
            <div style='background: #dcfce7; border-radius: 8px; padding: 16px; margin-top: 20px; border-left: 4px solid #22c55e;'>
                <p style='color: #16a34a; font-weight: 600; margin-bottom: 4px;'>✓ Payment Received</p>
                <p style='color: #15803d; font-size: 14px;'>Paid on {$paidDate}</p>
            </div>
            " : "") . "
            
            " . ($invoice->notes ? "
            <div style='margin-top: 30px; padding: 20px; background: #f8fafc; border-radius: 8px;'>
                <h3 style='font-size: 14px; color: #64748b; margin-bottom: 8px;'>Notes</h3>
                <p style='font-size: 14px; color: #475569;'>{$invoice->notes}</p>
            </div>
            " : "") . "
        </div>
        
        <div class="footer">
            <p>Thank you for your payment!</p>
            <p style='margin-top: 8px;'>For any questions, please contact {$org->name}</p>
        </div>
    </div>
</body>
</html>
HTML;
    }
}
