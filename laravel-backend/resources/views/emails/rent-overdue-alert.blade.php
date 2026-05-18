<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <style>
        body { font-family: Arial, sans-serif; color: #333; line-height: 1.6; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #dc2626; color: white; padding: 20px; border-radius: 8px 8px 0 0; }
        .body { background: #fef2f2; padding: 24px; border: 1px solid #fecaca; }
        .amount { font-size: 28px; font-weight: bold; color: #dc2626; }
        .footer { font-size: 12px; color: #9ca3af; padding: 16px; text-align: center; }
        .alert-box { background: #fee2e2; border: 1px solid #fca5a5; border-radius: 6px; padding: 12px; margin: 16px 0; }
    </style>
</head>
<body>
<div class="container">
    <div class="header">
        <h2>⚠️ Overdue Rent Payment Alert</h2>
    </div>
    <div class="body">
        <p>Dear <strong>{{ $invoice->resident?->name ?? 'Resident' }}</strong>,</p>

        <div class="alert-box">
            <strong>Your rent payment is OVERDUE.</strong> Immediate action is required.
        </div>

        <table style="width:100%; border-collapse: collapse; margin: 16px 0;">
            <tr>
                <td style="padding: 8px; border-bottom: 1px solid #fecaca;"><strong>Apartment</strong></td>
                <td style="padding: 8px; border-bottom: 1px solid #fecaca;">{{ $invoice->apartment?->number ?? 'N/A' }}</td>
            </tr>
            <tr>
                <td style="padding: 8px; border-bottom: 1px solid #fecaca;"><strong>Amount Overdue</strong></td>
                <td style="padding: 8px; border-bottom: 1px solid #fecaca;" class="amount">BDT {{ number_format($invoice->amount, 2) }}</td>
            </tr>
            <tr>
                <td style="padding: 8px;"><strong>Was Due On</strong></td>
                <td style="padding: 8px;">{{ $invoice->due_date->format('d F Y') }}</td>
            </tr>
        </table>

        <p>Please make your payment immediately to avoid further penalties. Contact your building manager if you need assistance.</p>
    </div>
    <div class="footer">
        <p>This is an automated message from <strong>{{ $invoice->organization?->name ?? 'Dwellio' }}</strong>. Please do not reply to this email.</p>
    </div>
</div>
</body>
</html>
