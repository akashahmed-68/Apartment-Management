<?php

namespace App\Models;

use App\Traits\BelongsToOrganization;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Visitor extends Model
{
    use BelongsToOrganization;

    protected $fillable = [
        'owner_id',
        'apartment_id',
        'resident_id',
        'name',
        'phone',
        'purpose',
        'pre_approved_by',
        'pass_code',
        'status',
        'check_in_at',
        'check_out_at',
    ];

    protected $casts = [
        'check_in_at'  => 'datetime',
        'check_out_at' => 'datetime',
    ];

    public function apartment(): BelongsTo
    {
        return $this->belongsTo(Apartment::class);
    }

    public function resident(): BelongsTo
    {
        return $this->belongsTo(Resident::class);
    }

    public function preApprovedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'pre_approved_by');
    }
}
