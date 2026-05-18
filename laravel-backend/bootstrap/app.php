<?php

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
        then: function () {
            Route::middleware('api')
                ->prefix('api')
                ->group(base_path('routes/api.php'));

            Route::middleware('api')
                ->prefix('api')
                ->group(base_path('routes/super-admin.php'));

            Route::middleware('api')
                ->prefix('api')
                ->group(base_path('routes/platform-admin.php'));
        },
    )
    ->withMiddleware(function (Middleware $middleware): void {
        // Mark API routes as stateless (no session/cookie auth)
        $middleware->statefulApi();

        // Register middleware aliases
        $middleware->alias([
            'auth'        => \App\Http\Middleware\Authenticate::class,
            'org.active'  => \App\Http\Middleware\EnsureOrganizationActive::class,
            'permission'  => \App\Http\Middleware\CheckPermission::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        // Return JSON for all API exceptions
        $exceptions->render(function (\Illuminate\Auth\AuthenticationException $e, Request $request) {
            if ($request->is('api/*')) {
                return response()->json([
                    'success'    => false,
                    'error_code' => 'UNAUTHENTICATED',
                    'message'    => 'Unauthenticated.',
                ], 401);
            }
        });

        $exceptions->render(function (\Illuminate\Database\Eloquent\ModelNotFoundException $e, Request $request) {
            if ($request->is('api/*')) {
                return response()->json([
                    'success'    => false,
                    'error_code' => 'NOT_FOUND',
                    'message'    => 'Resource not found.',
                ], 404);
            }
        });

        $exceptions->render(function (\Illuminate\Validation\ValidationException $e, Request $request) {
            if ($request->is('api/*')) {
                return response()->json([
                    'success'    => false,
                    'error_code' => 'VALIDATION_ERROR',
                    'message'    => 'The given data was invalid.',
                    'errors'     => $e->errors(),
                ], 422);
            }
        });
    })->create();
