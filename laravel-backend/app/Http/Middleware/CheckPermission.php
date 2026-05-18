<?php

namespace App\Http\Middleware;

use App\Services\PermissionService;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class CheckPermission
{
    public function __construct(private PermissionService $permissionService) {}

    /**
     * Handle an incoming request.
     * Usage in routes: middleware('permission:manage-apartments')
     */
    public function handle(Request $request, Closure $next, string $permission): Response
    {
        $user = $request->user();

        if (! $user) {
            return response()->json([
                'success'    => false,
                'error_code' => 'UNAUTHENTICATED',
                'message'    => 'Unauthenticated.',
            ], 401);
        }

        if (! $this->permissionService->userHasPermission($user, $permission)) {
            return response()->json([
                'success'    => false,
                'error_code' => 'FORBIDDEN',
                'message'    => 'You do not have permission to perform this action.',
            ], 403);
        }

        return $next($request);
    }
}
