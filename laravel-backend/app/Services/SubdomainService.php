<?php

namespace App\Services;

use App\Models\Organization;

class SubdomainService
{
    /**
     * Generate a unique subdomain from an organization name.
     *
     * Steps:
     * 1. Lowercase the name
     * 2. Replace spaces with hyphens
     * 3. Strip non-alphanumeric characters (except hyphens)
     * 4. Trim leading/trailing hyphens
     * 5. Append numeric suffix if the base subdomain is already taken
     */
    public function generate(string $orgName, ?int $excludeId = null): string
    {
        $base = $this->slugify($orgName);

        if (empty($base)) {
            $base = 'organization';
        }

        $subdomain = $base;
        $counter   = 1;

        while ($this->isTaken($subdomain, $excludeId)) {
            $subdomain = $base . '-' . $counter;
            $counter++;
        }

        return $subdomain;
    }

    /**
     * Convert a string to a URL-safe slug.
     */
    private function slugify(string $name): string
    {
        $slug = strtolower($name);
        $slug = str_replace(' ', '-', $slug);
        $slug = preg_replace('/[^a-z0-9\-]/', '', $slug);
        $slug = preg_replace('/-+/', '-', $slug); // collapse multiple hyphens
        return trim($slug, '-');
    }

    /**
     * Check if a subdomain is already taken.
     */
    private function isTaken(string $subdomain, ?int $excludeId = null): bool
    {
        $query = Organization::where('subdomain', $subdomain);

        if ($excludeId) {
            $query->where('id', '!=', $excludeId);
        }

        return $query->exists();
    }
}
