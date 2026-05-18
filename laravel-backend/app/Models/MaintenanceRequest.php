<?php

namespace App\Models;

use App\Traits\BelongsToOrganization;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class MaintenanceRequest extends Model
{
    use BelongsToOrganization;

    protected $table = 'maintenance_requests';

    protected $fillable = [
        'owner_id',
        'apartment_id',
        'resident_id',
        'submitted_by',
        'assigned_to',
        'title',
        'description',
        'priority',
        'status',
        'estimated_cost',
        'actual_cost',
        'resolved_at',
        'rating',
        'rated_by',
    ];

    protected $casts = [
        'estimated_cost' => 'decimal:2',
        'actual_cost'    => 'decimal:2',
        'resolved_at'    => 'datetime',
        'rating'         => 'integer',
    ];

    protected $appends = [
        'apartment_number',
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

    public function apartment(): BelongsTo
    {
        return $this->belongsTo(Apartment::class);
    }

    public function resident(): BelongsTo
    {
        return $this->belongsTo(Resident::class);
    }

    public function submittedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'submitted_by');
    }

    public function assignedTo(): BelongsTo
    {
        return $this->belongsTo(User::class, 'assigned_to');
    }

    public function ratedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'rated_by');
    }

    /**
     * Map internal DB status 'completed' to API status 'resolved'.
     */
    public function getApiStatusAttribute(): string
    {
        return $this->status === 'completed' ? 'resolved' : $this->status;
    }
}
