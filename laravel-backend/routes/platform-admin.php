<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Auth\PlatformAdminAuthController;
use App\Http\Controllers\PlatformAdminController;

/*
|--------------------------------------------------------------------------
| Platform Admin Routes (Read-Only Support Staff)
|--------------------------------------------------------------------------
*/
Route::prefix('platform-admin')->group(function () {
    Route::post('login', [PlatformAdminAuthController::class, 'login']);

    Route::middleware('auth:platform-admin')->group(function () {
        Route::post('logout', [PlatformAdminAuthController::class, 'logout']);
        Route::get('profile', [PlatformAdminAuthController::class, 'profile']);

        // Read-only organization views
        Route::get('organizations', [PlatformAdminController::class, 'organizations']);
        Route::get('organizations/{id}/users', [PlatformAdminController::class, 'organizationUsers']);
    });
});
