<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Organization extends Model
{
    /**
     * The table name — "owners" instead of "organizations"
     * to match the renamed schema.
     */
    protected $table = 'owners';

    protected $fillable = [
        'name',
        'subdomain',
        'plan_id',
        'is_active',
        'min_stay_months',
    ];

    protected $casts = [
        'is_active'        => 'boolean',
        'min_stay_months'  => 'integer',
    ];

    // -------------------------------------------------------------------------
    // Relationships
    // -------------------------------------------------------------------------

    public function plan(): BelongsTo
    {
        return $this->belongsTo(Plan::class);
    }

    public function subscription(): HasOne
    {
        return $this->hasOne(Subscription::class, 'owner_id');
    }

    public function users(): HasMany
    {
        return $this->hasMany(User::class, 'owner_id');
    }

    public function buildings(): HasMany
    {
        return $this->hasMany(Building::class, 'owner_id');
    }

    public function apartments(): HasMany
    {
        return $this->hasMany(Apartment::class, 'owner_id');
    }

    public function residents(): HasMany
    {
        return $this->hasMany(Resident::class, 'owner_id');
    }

    public function leases(): HasMany
    {
        return $this->hasMany(Lease::class, 'owner_id');
    }

    public function invoices(): HasMany
    {
        return $this->hasMany(Invoice::class, 'owner_id');
    }

    public function payments(): HasMany
    {
        return $this->hasMany(Payment::class, 'owner_id');
    }

    public function expenses(): HasMany
    {
        return $this->hasMany(Expense::class, 'owner_id');
    }

    public function staff(): HasMany
    {
        return $this->hasMany(Staff::class, 'owner_id');
    }

    public function notices(): HasMany
    {
        return $this->hasMany(Notice::class, 'owner_id');
    }

    public function polls(): HasMany
    {
        return $this->hasMany(Poll::class, 'owner_id');
    }

    public function notificationSetting(): HasOne
    {
        return $this->hasOne(NotificationSetting::class, 'owner_id');
    }
}
