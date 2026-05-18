<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureOrganizationActive
{
    /**
     * Handle an incoming request.
     * Rejects the request if the authenticated user's organization is inactive.
     */
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if (! $user) {
            return response()->json([
                'success'    => false,
                'error_code' => 'UNAUTHENTICATED',
                'message'    => 'Unauthenticated.',
            ], 401);
        }

        // Load organization if not already loaded
        $organization = $user->organization ?? $user->load('organization')->organization;

        if (! $organization || ! $organization->is_active) {
            return response()->json([
                'success'    => false,
                'error_code' => 'TENANT_INACTIVE',
                'message'    => 'Your organization account is inactive. Please contact support.',
            ], 403);
        }

        return $next($request);
    }
}
