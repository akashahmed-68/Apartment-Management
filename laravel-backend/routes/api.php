<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Auth\AuthController;
use App\Http\Controllers\Auth\StaffAuthController;
use App\Http\Controllers\BuildingController;
use App\Http\Controllers\ApartmentController;
use App\Http\Controllers\ResidentController;
use App\Http\Controllers\PaymentController;
use App\Http\Controllers\InvoiceController;
use App\Http\Controllers\ComplaintController;
use App\Http\Controllers\ExpenseController;
use App\Http\Controllers\VisitorController;
use App\Http\Controllers\StaffManagementController;
use App\Http\Controllers\NoticeBoardController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\ReportController;
use App\Http\Controllers\OrgUserController;
use App\Http\Controllers\SettingsController;
use App\Http\Controllers\NotificationSettingsController;
use App\Http\Controllers\NotificationLogController;
use App\Http\Controllers\UserNotificationController;

/*
|--------------------------------------------------------------------------
| Auth Routes (Owner / Manager / Resident)
|--------------------------------------------------------------------------
*/
Route::prefix('auth')->group(function () {
    Route::post('register', [AuthController::class, 'register']);
    Route::post('login', [AuthController::class, 'login']);
    Route::post('forgot-password', [AuthController::class, 'forgotPassword']);
    Route::post('reset-password', [AuthController::class, 'resetPassword']);

    Route::middleware(['auth:sanctum', 'org.active'])->group(function () {
        Route::post('logout', [AuthController::class, 'logout']);
        Route::get('profile', [AuthController::class, 'profile']);
        Route::put('profile', [AuthController::class, 'updateProfile']);
        Route::put('password', [AuthController::class, 'changePassword']);
        Route::put('notifications', [AuthController::class, 'updateNotificationPreferences']);
    });
});

/*
|--------------------------------------------------------------------------
| Staff Auth Routes
|--------------------------------------------------------------------------
*/
Route::prefix('staff')->group(function () {
    Route::post('login', [StaffAuthController::class, 'login']);
    Route::middleware('auth:sanctum')->post('logout', [StaffAuthController::class, 'logout']);
});

/*
|--------------------------------------------------------------------------
| Protected Routes (Owner / Manager / Resident / Staff)
|--------------------------------------------------------------------------
*/
Route::middleware(['auth:sanctum', 'org.active'])->group(function () {

    // Buildings
    Route::get('buildings', [BuildingController::class, 'index']);
    Route::post('buildings', [BuildingController::class, 'store']);
    Route::put('buildings/{id}', [BuildingController::class, 'update']);
    Route::delete('buildings/{id}', [BuildingController::class, 'destroy']);

    // Apartments
    Route::get('apartments/statistics', [ApartmentController::class, 'statistics']);
    Route::post('apartments/bulk-update-status', [ApartmentController::class, 'bulkUpdateStatus']);
    Route::get('apartments/{id}/tenants', [ApartmentController::class, 'residents']);
    Route::post('apartments/{id}/tenants', [ApartmentController::class, 'assignResident']);
    Route::delete('apartments/{id}/tenants/{residentId}', [ApartmentController::class, 'removeResident']);
    Route::apiResource('apartments', ApartmentController::class);

    // Residents (exposed as /tenants for frontend compatibility)
    Route::put('tenants/{id}/toggle-status', [ResidentController::class, 'toggleStatus']);
    Route::apiResource('tenants', ResidentController::class);

    // Payments
    Route::get('payments/export', [PaymentController::class, 'export']);
    Route::get('payments/{id}/receipt', [PaymentController::class, 'receipt']);
    Route::put('payments/{id}/status', [PaymentController::class, 'updateStatus']);
    Route::apiResource('payments', PaymentController::class);

    // Invoices
    Route::post('invoices/generate', [InvoiceController::class, 'generate']);
    Route::get('invoices/summary', [InvoiceController::class, 'summary']);
    Route::post('invoices/mark-overdue', [InvoiceController::class, 'markOverdue']);
    Route::post('invoices/{id}/mark-paid', [InvoiceController::class, 'markPaid']);
    Route::post('invoices/{id}/send-reminder', [InvoiceController::class, 'sendReminder']);
    Route::get('invoices/{id}/download', [InvoiceController::class, 'download']);
    Route::put('invoices/{id}/status', [InvoiceController::class, 'updateStatus']);
    Route::apiResource('invoices', InvoiceController::class)->except(['store', 'update']);

    // Complaints (maintenance_requests)
    Route::get('complaints/staff', [ComplaintController::class, 'staffList']);
    Route::put('complaints/{id}/status', [ComplaintController::class, 'updateStatus']);
    Route::put('complaints/{id}/assign', [ComplaintController::class, 'assign']);
    Route::post('complaints/{id}/rate', [ComplaintController::class, 'rate']);
    Route::apiResource('complaints', ComplaintController::class);

    // Expenses
    Route::get('expenses/summary', [ExpenseController::class, 'summary']);
    Route::get('expenses/categories', [ExpenseController::class, 'categories']);
    Route::post('expenses/categories', [ExpenseController::class, 'storeCategory']);
    Route::delete('expenses/categories/{id}', [ExpenseController::class, 'destroyCategory']);
    Route::apiResource('expenses', ExpenseController::class)->except(['show']);

    // Visitors
    Route::get('visitors/stats', [VisitorController::class, 'stats']);
    Route::put('visitors/{id}/checkin', [VisitorController::class, 'checkIn']);
    Route::put('visitors/{id}/checkout', [VisitorController::class, 'checkOut']);
    Route::put('visitors/{id}/approve', [VisitorController::class, 'approve']);
    Route::put('visitors/{id}/deny', [VisitorController::class, 'deny']);
    Route::apiResource('visitors', VisitorController::class)->except(['show', 'update']);

    // Staff Management
    Route::get('staff/attendance/report', [StaffManagementController::class, 'attendanceReport']);
    Route::get('staff/attendance', [StaffManagementController::class, 'getAttendance']);
    Route::post('staff/attendance', [StaffManagementController::class, 'saveAttendance']);
    Route::apiResource('staff', StaffManagementController::class)->except(['show']);

    // Notice Board
    Route::get('notices', [NoticeBoardController::class, 'indexNotices']);
    Route::post('notices', [NoticeBoardController::class, 'storeNotice']);
    Route::delete('notices/{id}', [NoticeBoardController::class, 'destroyNotice']);
    Route::get('polls', [NoticeBoardController::class, 'indexPolls']);
    Route::post('polls', [NoticeBoardController::class, 'storePoll']);
    Route::post('polls/{id}/vote', [NoticeBoardController::class, 'vote']);
    Route::put('polls/{id}/close', [NoticeBoardController::class, 'closePoll']);
    Route::delete('polls/{id}', [NoticeBoardController::class, 'destroyPoll']);

    // Dashboard & Reports
    Route::get('dashboard', [DashboardController::class, 'index']);
    Route::get('reports', [ReportController::class, 'index']);

    // Org User Creation
    Route::post('users', [OrgUserController::class, 'store']);

    // Settings
    Route::get('settings/lease-policy', [SettingsController::class, 'getLeasePolicy']);
    Route::post('settings/lease-policy', [SettingsController::class, 'setLeasePolicy']);
    Route::put('tenant/settings', [SettingsController::class, 'updateOrgSettings']);

    // Notification Settings & Logs
    Route::get('notification-settings', [NotificationSettingsController::class, 'show']);
    Route::put('notification-settings', [NotificationSettingsController::class, 'update']);
    Route::get('notification-logs', [NotificationLogController::class, 'index']);

    // In-app User Notifications
    Route::get('notifications', [UserNotificationController::class, 'index']);
    Route::get('notifications/unread-count', [UserNotificationController::class, 'unreadCount']);
    Route::put('notifications/read-all', [UserNotificationController::class, 'markAllRead']);
    Route::put('notifications/{id}/read', [UserNotificationController::class, 'markRead']);
});
