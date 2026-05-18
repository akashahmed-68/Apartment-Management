<?php

namespace App\Models;

use App\Traits\BelongsToOrganization;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Apartment extends Model
{
    use BelongsToOrganization;

    protected $fillable = [
        'owner_id',
        'building_id',
        'number',
        'floor',
        'rent_amount',
        'status',
        'description',
    ];

    protected $casts = [
        'floor'       => 'integer',
        'rent_amount' => 'decimal:2',
    ];

    protected $appends = ['building_name', 'resident_name'];

    /**
     * Get the building name accessor.
     */
    public function getBuildingNameAttribute(): ?string
    {
        return $this->building?->name;
    }

    /**
     * Get the active resident name accessor.
     */
    public function getResidentNameAttribute(): ?string
    {
        if (!$this->relationLoaded('activeResident')) {
            return null;
        }
        return $this->activeResident?->name;
    }

    public function building(): BelongsTo
    {
        return $this->belongsTo(Building::class);
    }

    public function residents(): HasMany
    {
        return $this->hasMany(Resident::class);
    }

    /**
     * The currently active resident (first active one).
     */
    public function activeResident(): HasOne
    {
        return $this->hasOne(Resident::class)->where('is_active', true)->latest();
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
}
