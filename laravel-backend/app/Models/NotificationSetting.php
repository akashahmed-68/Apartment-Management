<?php

namespace App\Models;

use App\Traits\BelongsToOrganization;
use Illuminate\Database\Eloquent\Model;

class NotificationSetting extends Model
{
    use BelongsToOrganization;

    protected $table = 'notification_settings';

    protected $fillable = [
        'owner_id',
        'email_enabled',
        'sms_enabled',
        'whatsapp_enabled',
        'days_before_due',
        'days_after_due',
    ];

    protected $casts = [
        'email_enabled'     => 'boolean',
        'sms_enabled'       => 'boolean',
        'whatsapp_enabled'  => 'boolean',
        'days_before_due'   => 'integer',
        'days_after_due'    => 'integer',
    ];
}
