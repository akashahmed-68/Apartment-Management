<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Auth\SuperAdminAuthController;
use App\Http\Controllers\SuperAdminController;

/*
|--------------------------------------------------------------------------
| Super Admin Routes
|--------------------------------------------------------------------------
*/
Route::prefix('super-admin')->group(function () {
    Route::post('login', [SuperAdminAuthController::class, 'login']);

    Route::middleware('auth:super-admin')->group(function () {
        Route::post('logout', [SuperAdminAuthController::class, 'logout']);
        Route::get('profile', [SuperAdminAuthController::class, 'profile']);

        // Platform stats
        Route::get('stats', [SuperAdminController::class, 'stats']);

        // Organizations
        Route::get('organizations', [SuperAdminController::class, 'organizations']);
        Route::put('organizations/{id}/toggle', [SuperAdminController::class, 'toggleOrganization']);
        Route::put('organizations/{id}/plan', [SuperAdminController::class, 'updateOrganizationPlan']);
        Route::delete('organizations/{id}', [SuperAdminController::class, 'deleteOrganization']);

        // Users
        Route::get('users', [SuperAdminController::class, 'users']);
        Route::put('users/{id}/role', [SuperAdminController::class, 'updateUserRole']);
        Route::put('users/{id}/toggle', [SuperAdminController::class, 'toggleUser']);

        // Super Admins management
        Route::get('super-admins', [SuperAdminController::class, 'listSuperAdmins']);
        Route::post('super-admins', [SuperAdminController::class, 'createSuperAdmin']);
        Route::put('super-admins/{id}/toggle', [SuperAdminController::class, 'toggleSuperAdmin']);

        // Platform Admins management
        Route::get('platform-admins', [SuperAdminController::class, 'listPlatformAdmins']);
        Route::post('platform-admins', [SuperAdminController::class, 'createPlatformAdmin']);
    });
});
