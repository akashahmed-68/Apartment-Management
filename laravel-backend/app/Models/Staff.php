<?php

namespace App\Models;

use App\Traits\BelongsToOrganization;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Staff extends Model
{
    use BelongsToOrganization;

    protected $table = 'staff';

    protected $fillable = [
        'owner_id',
        'building_id',
        'name',
        'role',
        'phone',
        'salary',
        'is_active',
        'joined_at',
    ];

    protected $casts = [
        'salary'    => 'decimal:2',
        'is_active' => 'boolean',
        'joined_at' => 'date',
    ];

    public function building(): BelongsTo
    {
        return $this->belongsTo(Building::class);
    }

    public function attendance(): HasMany
    {
        return $this->hasMany(StaffAttendance::class);
    }
}
