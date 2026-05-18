<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Payment Confirmation</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
        }
        .header {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 30px;
            text-align: center;
            border-radius: 10px 10px 0 0;
        }
        .header h1 {
            margin: 0;
            font-size: 24px;
        }
        .content {
            background: #f9fafb;
            padding: 30px;
            border: 1px solid #e5e7eb;
        }
        .success-icon {
            text-align: center;
            font-size: 48px;
            margin-bottom: 20px;
        }
        .info-box {
            background: white;
            border: 1px solid #e5e7eb;
            border-radius: 8px;
            padding: 20px;
            margin: 20px 0;
        }
        .info-row {
            display: flex;
            justify-content: space-between;
            padding: 10px 0;
            border-bottom: 1px solid #f3f4f6;
        }
        .info-row:last-child {
            border-bottom: none;
        }
        .info-label {
            color: #6b7280;
            font-weight: 500;
        }
        .info-value {
            color: #111827;
            font-weight: 600;
        }
        .amount {
            font-size: 32px;
            color: #10b981;
            text-align: center;
            margin: 20px 0;
            font-weight: bold;
        }
        .footer {
            text-align: center;
            padding: 20px;
            color: #6b7280;
            font-size: 14px;
        }
        .button {
            display: inline-block;
            background: #667eea;
            color: white;
            padding: 12px 30px;
            text-decoration: none;
            border-radius: 6px;
            margin: 20px 0;
        }
    </style>
</head>
<body>
    <div class="header">
        <h1>✅ Payment Confirmed</h1>
    </div>
    
    <div class="content">
        <div class="success-icon">🎉</div>
        
        <p>Dear <strong>{{ $residentName }}</strong>,</p>
        
        <p>We are pleased to confirm that your payment has been successfully received and approved!</p>
        
        <div class="amount">৳{{ $amount }}</div>
        
        <div class="info-box">
            <div class="info-row">
                <span class="info-label">Apartment</span>
                <span class="info-value">{{ $apartmentNumber }}</span>
            </div>
            <div class="info-row">
                <span class="info-label">Payment Date</span>
                <span class="info-value">{{ $paymentDate }}</span>
            </div>
            <div class="info-row">
                <span class="info-label">Payment Method</span>
                <span class="info-value">{{ $paymentMethod }}</span>
            </div>
            @if($transactionId)
            <div class="info-row">
                <span class="info-label">Transaction ID</span>
                <span class="info-value">{{ $transactionId }}</span>
            </div>
            @endif
        </div>
        
        <p>Thank you for your prompt payment. Your account is now up to date.</p>
        
        <p>If you have any questions or concerns, please don't hesitate to contact us.</p>
    </div>
    
    <div class="footer">
        <p>This is an automated message. Please do not reply to this email.</p>
        <p>&copy; {{ date('Y') }} Dwellio. All rights reserved.</p>
    </div>
</body>
</html>
