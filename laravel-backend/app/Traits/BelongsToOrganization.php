<?php

namespace App\Traits;

use App\Models\Organization;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

trait BelongsToOrganization
{
    /**
     * Boot the trait — register the global scope automatically on all models using it.
     */
    protected static function bootBelongsToOrganization(): void
    {
        static::addGlobalScope('organization', function (Builder $builder) {
            // Only apply scope when a regular User is authenticated (not SuperAdmin/PlatformAdmin)
            $user = auth()->user();
            if ($user instanceof User) {
                $table = $builder->getModel()->getTable();
                $builder->where($table . '.owner_id', $user->owner_id);
            }
        });
    }

    /**
     * Get the organization this model belongs to.
     */
    public function organization(): BelongsTo
    {
        return $this->belongsTo(Organization::class, 'owner_id');
    }
}
