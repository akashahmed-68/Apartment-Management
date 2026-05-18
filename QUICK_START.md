# 🚀 Quick Start Guide - Multi-Month Payment System

## What's New?

Your Apartment Management System now supports **recording payments for multiple months** at once! When a tenant has due rent for 1, 2, 3, or more months, you can record it all in a single payment.

---

## How to Use

### 1️⃣ Record a Payment

1. Go to **Payments** page
2. Click **"Record Payment"** button
3. Select the apartment
4. Choose **number of months** (1-12)
5. Watch the total amount **auto-calculate**
6. Fill in payment details
7. Click **"Record Payment"**

### 2️⃣ Approve a Payment

1. Find the payment with **"Pending"** status
2. Click the **green checkmark (✓)** button
3. Confirm approval
4. **Tenant automatically receives notification!** 📧📱

### 3️⃣ View Payment Receipt

1. Click the **eye icon (👁️)** on any payment
2. View all payment details
3. Print if needed

---

## Example Scenarios

### Scenario 1: Single Month
- Apartment rent: **৳15,000/month**
- Months: **1**
- **Total: ৳15,000**

### Scenario 2: Three Months Due
- Apartment rent: **৳15,000/month**
- Months: **3**
- **Total: ৳45,000** (automatically calculated!)
- Shows **"3 months"** badge in payments list

### Scenario 3: With Late Fee
- Apartment rent: **৳15,000/month**
- Months: **2**
- Late fee: **৳500**
- **Total: ৳30,500**

---

## Key Features

✅ **Auto-calculation** - Total = Monthly Rent × Months  
✅ **Visual breakdown** - See exactly how the total is calculated  
✅ **Tenant info** - View tenant name while recording payment  
✅ **Automatic notifications** - Email/SMS/WhatsApp sent on approval  
✅ **Payment methods** - bKash, Nagad, Rocket, Bank Transfer, Cash, Card  
✅ **Notes field** - Add any additional information  
✅ **Bengali currency** - ৳ symbol throughout  
✅ **Status tracking** - Pending, Completed, Failed, Refunded  

---

## Payment Workflow

```
1. Record Payment (Status: Pending)
   ↓
2. Owner Reviews Payment
   ↓
3. Owner Approves (✓) or Rejects (✗)
   ↓
4. If Approved:
   - Status → Completed
   - Notification sent to tenant
   - Statistics updated
```

---

## Statistics Dashboard

At the top of the Payments page, you'll see:

📊 **Collected** - Total amount collected  
⏰ **Pending** - Total amount pending approval  
💰 **Paid This Month** - Number of payments this month  
📈 **Late Payments** - Number of payments with late fees  

---

## Search & Filter

- 🔍 **Search** by tenant name or apartment number
- 🎯 **Filter** by status (All, Completed, Pending, Failed, Refunded)
- 📄 **Pagination** for large payment lists

---

## Notifications

When you approve a payment, the system automatically sends:

📧 **Email** - Payment confirmation with details  
📱 **SMS** - Quick notification (if configured)  
💬 **WhatsApp** - Message with payment info (if configured)  

All notifications are logged in the database for tracking.

---

## Tips & Tricks

💡 **Tip 1**: The amount auto-calculates when you change the number of months  
💡 **Tip 2**: You can edit the amount manually if needed  
💡 **Tip 3**: Add notes to remember important details  
💡 **Tip 4**: Use transaction ID for digital payments (bKash, Nagad, etc.)  
💡 **Tip 5**: Late fees are displayed separately in red  

---

## Common Questions

### Q: Can I record payment for more than 12 months?
**A**: The system allows 1-12 months. For longer periods, create multiple payments.

### Q: What if the apartment has no tenant?
**A**: You can still record the payment. The tenant field will show "—".

### Q: Can I edit a payment after recording?
**A**: Currently, you can only change the status (approve/reject). Contact support for other changes.

### Q: What happens if notification fails?
**A**: The payment is still approved. Notification failures are logged but don't affect the payment.

### Q: Can I see which months are covered?
**A**: The payment shows "X months" badge. Add specific months in the notes field.

---

## Need Help?

📚 **Full Documentation**: See `MULTI_MONTH_PAYMENT_IMPLEMENTATION.md`  
🧪 **Testing Guide**: See `TESTING_GUIDE.md`  
✅ **Implementation Status**: See `IMPLEMENTATION_COMPLETE.md`  

---

## Configuration Required

### For Email Notifications:
Add to `.env` file:
```env
MAIL_MAILER=smtp
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_USERNAME=your-email@gmail.com
MAIL_PASSWORD=your-app-password
MAIL_ENCRYPTION=tls
MAIL_FROM_ADDRESS=your-email@gmail.com
MAIL_FROM_NAME="Apartment Management"
```

### For SMS Notifications (Optional):
```env
SMS_PROVIDER=sslwireless
SMS_API_KEY=your-api-key
SMS_SENDER_ID=your-sender-id
```

### For WhatsApp Notifications (Optional):
```env
WHATSAPP_PROVIDER=twilio
WHATSAPP_ACCOUNT_SID=your-account-sid
WHATSAPP_AUTH_TOKEN=your-auth-token
WHATSAPP_FROM_NUMBER=whatsapp:+1234567890
```

---

## Quick Troubleshooting

### Issue: Apartment dropdown is empty
**Fix**: Make sure you have created buildings and apartments first

### Issue: Tenant name not showing
**Fix**: Ensure tenant is assigned to the apartment and is active

### Issue: Amount not calculating
**Fix**: Check that the apartment has a rent amount set

### Issue: Notifications not sending
**Fix**: Verify email/SMS/WhatsApp credentials in `.env` file

---

## Success! 🎉

You're now ready to use the multi-month payment system!

**Remember**:
1. Select apartment
2. Choose number of months
3. Watch it auto-calculate
4. Record payment
5. Approve when ready
6. Tenant gets notified automatically!

---

**Happy Managing!** 🏢💰
