<?php

namespace App\Models;

use App\Traits\BelongsToOrganization;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class RentHistory extends Model
{
    use BelongsToOrganization;

    protected $table = 'rent_history';

    protected $fillable = [
        'owner_id',
        'lease_id',
        'apartment_id',
        'resident_id',
        'old_rent',
        'new_rent',
        'effective_date',
        'reason',
        'changed_by',
    ];

    protected $casts = [
        'old_rent'       => 'decimal:2',
        'new_rent'       => 'decimal:2',
        'effective_date' => 'date',
    ];

    public function lease(): BelongsTo
    {
        return $this->belongsTo(Lease::class);
    }

    public function apartment(): BelongsTo
    {
        return $this->belongsTo(Apartment::class);
    }

    public function resident(): BelongsTo
    {
        return $this->belongsTo(Resident::class);
    }

    public function changedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'changed_by');
    }
}
