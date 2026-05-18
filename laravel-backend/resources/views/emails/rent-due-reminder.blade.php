<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <style>
        body { font-family: Arial, sans-serif; color: #333; line-height: 1.6; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #4f46e5; color: white; padding: 20px; border-radius: 8px 8px 0 0; }
        .body { background: #f9fafb; padding: 24px; border: 1px solid #e5e7eb; }
        .amount { font-size: 28px; font-weight: bold; color: #4f46e5; }
        .footer { font-size: 12px; color: #9ca3af; padding: 16px; text-align: center; }
        .btn { display: inline-block; background: #4f46e5; color: white; padding: 12px 24px; border-radius: 6px; text-decoration: none; }
    </style>
</head>
<body>
<div class="container">
    <div class="header">
        <h2>🏠 Rent Payment Reminder</h2>
    </div>
    <div class="body">
        <p>Dear <strong>{{ $invoice->resident?->name ?? 'Resident' }}</strong>,</p>
        <p>This is a friendly reminder that your rent payment is due soon.</p>

        <table style="width:100%; border-collapse: collapse; margin: 16px 0;">
            <tr>
                <td style="padding: 8px; border-bottom: 1px solid #e5e7eb;"><strong>Apartment</strong></td>
                <td style="padding: 8px; border-bottom: 1px solid #e5e7eb;">{{ $invoice->apartment?->number ?? 'N/A' }}</td>
            </tr>
            <tr>
                <td style="padding: 8px; border-bottom: 1px solid #e5e7eb;"><strong>Amount Due</strong></td>
                <td style="padding: 8px; border-bottom: 1px solid #e5e7eb;" class="amount">BDT {{ number_format($invoice->amount, 2) }}</td>
            </tr>
            <tr>
                <td style="padding: 8px;"><strong>Due Date</strong></td>
                <td style="padding: 8px;">{{ $invoice->due_date->format('d F Y') }}</td>
            </tr>
        </table>

        <p>Please ensure your payment is made on or before the due date to avoid any late fees.</p>
        <p>If you have already made the payment, please disregard this reminder.</p>
    </div>
    <div class="footer">
        <p>This is an automated message from <strong>{{ $invoice->organization?->name ?? 'Dwellio' }}</strong>. Please do not reply to this email.</p>
    </div>
</div>
</body>
</html>
