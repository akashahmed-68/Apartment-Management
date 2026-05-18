<?php

namespace App\Models;

use App\Traits\BelongsToOrganization;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Database\Eloquent\SoftDeletes;

class Resident extends Model
{
    use BelongsToOrganization, SoftDeletes;

    protected $fillable = [
        'owner_id',
        'apartment_id',
        'user_id',
        'name',
        'email',
        'phone',
        'is_active',
    ];

    protected $casts = [
        'is_active' => 'boolean',
    ];

    protected $appends = [
        'apartment_number',
        'building_name',
        'lease_start',
        'lease_rent',
    ];

    /**
     * Get apartment number accessor.
     */
    public function getApartmentNumberAttribute(): ?string
    {
        if (!$this->relationLoaded('apartment')) {
            return null;
        }
        return $this->apartment?->number;
    }

    /**
     * Get building name accessor.
     */
    public function getBuildingNameAttribute(): ?string
    {
        if (!$this->relationLoaded('apartment')) {
            return null;
        }
        return $this->apartment?->building?->name;
    }

    /**
     * Get lease start date accessor.
     */
    public function getLeaseStartAttribute(): ?string
    {
        if (!$this->relationLoaded('activeLease')) {
            return null;
        }
        return $this->activeLease?->start_date;
    }

    /**
     * Get lease rent amount accessor.
     */
    public function getLeaseRentAttribute()
    {
        if (!$this->relationLoaded('activeLease')) {
            return null;
        }
        $amount = $this->activeLease?->rent_amount;
        return $amount !== null ? (float) $amount : null;
    }

    public function apartment(): BelongsTo
    {
        return $this->belongsTo(Apartment::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function leases(): HasMany
    {
        return $this->hasMany(Lease::class);
    }

    public function activeLease(): HasOne
    {
        return $this->hasOne(Lease::class)->where('status', 'active')->latest();
    }

    public function invoices(): HasMany
    {
        return $this->hasMany(Invoice::class);
    }

    public function payments(): HasMany
    {
        return $this->hasMany(Payment::class);
    }

    public function maintenanceRequests(): HasMany
    {
        return $this->hasMany(MaintenanceRequest::class);
    }

    public function visitors(): HasMany
    {
        return $this->hasMany(Visitor::class);
    }

    public function notificationLogs(): HasMany
    {
        return $this->hasMany(NotificationLog::class);
    }
}
