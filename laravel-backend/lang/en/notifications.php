<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Notification Message Templates
    |--------------------------------------------------------------------------
    */

    // Email subjects
    'email_due_reminder_subject'  => 'Rent Payment Reminder - Due on :due_date',
    'email_overdue_alert_subject' => 'Overdue Rent Payment - Action Required',

    // SMS / WhatsApp messages (concise)
    'sms_due_reminder' => 'Dear :name, your rent of BDT :amount for Apt :apartment is due on :due_date. Please pay on time. - Dwellio',
    'sms_overdue_alert' => 'Dear :name, your rent of BDT :amount for Apt :apartment was due on :due_date and is now OVERDUE. Please pay immediately. - Dwellio',

];
