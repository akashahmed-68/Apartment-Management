<?php

namespace App\Models;

use App\Traits\BelongsToOrganization;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Invoice extends Model
{
    use BelongsToOrganization;

    protected $fillable = [
        'owner_id',
        'resident_id',
        'apartment_id',
        'lease_id',
        'amount',
        'status',
        'due_date',
        'paid_at',
        'notes',
    ];

    protected $casts = [
        'amount'   => 'decimal:2',
        'due_date' => 'date',
        'paid_at'  => 'datetime',
    ];

    protected $appends = [
        'apartment_number',
        'resident_name',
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
     * Get resident name accessor.
     */
    public function getResidentNameAttribute(): ?string
    {
        if (!$this->relationLoaded('resident')) {
            return null;
        }
        return $this->resident?->name;
    }

    public function resident(): BelongsTo
    {
        return $this->belongsTo(Resident::class);
    }

    public function apartment(): BelongsTo
    {
        return $this->belongsTo(Apartment::class);
    }

    public function lease(): BelongsTo
    {
        return $this->belongsTo(Lease::class);
    }

    public function payments(): HasMany
    {
        return $this->hasMany(Payment::class);
    }

    public function notificationLogs(): HasMany
    {
        return $this->hasMany(NotificationLog::class);
    }

    public function organization(): BelongsTo
    {
        return $this->belongsTo(Organization::class, 'owner_id');
    }
}