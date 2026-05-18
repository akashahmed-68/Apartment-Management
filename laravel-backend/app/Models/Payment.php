<?php

namespace App\Models;

use App\Traits\BelongsToOrganization;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class Payment extends Model
{
    use BelongsToOrganization, SoftDeletes;

    protected $fillable = [
        'owner_id',
        'apartment_id',
        'resident_id',
        'lease_id',
        'invoice_id',
        'amount',
        'late_fee',
        'payment_method',
        'status',
        'payment_date',
        'due_date',
        'transaction_id',
        'notes',
        'months_paid',
    ];

    protected $casts = [
        'amount'       => 'decimal:2',
        'late_fee'     => 'decimal:2',
        'payment_date' => 'date',
        'due_date'     => 'date',
        'months_paid'  => 'integer',
    ];

    protected $appends = [
        'apartment_number',
        'resident_name',
        'building_name',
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
        if ($this->relationLoaded('resident') && $this->resident) {
            return $this->resident->name;
        }

        if ($this->relationLoaded('apartment') && $this->apartment) {
            return $this->apartment->activeResident?->name;
        }

        return null;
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

    public function apartment(): BelongsTo
    {
        return $this->belongsTo(Apartment::class);
    }

    public function resident(): BelongsTo
    {
        return $this->belongsTo(Resident::class);
    }

    public function lease(): BelongsTo
    {
        return $this->belongsTo(Lease::class);
    }

    public function invoice(): BelongsTo
    {
        return $this->belongsTo(Invoice::class);
    }

    public function organization(): BelongsTo
    {
        return $this->belongsTo(Organization::class, 'owner_id');
    }
}
