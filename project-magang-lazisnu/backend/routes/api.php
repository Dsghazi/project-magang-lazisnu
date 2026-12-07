<?php

use App\Http\Controllers\Api\V1\Admin\ActivityLogController;
use App\Http\Controllers\Api\V1\Admin\AdminUserController;
use App\Http\Controllers\Api\V1\Admin\DashboardController;
use App\Http\Controllers\Api\V1\Admin\RoleController;
use App\Http\Controllers\Api\V1\Admin\SettingController;
use App\Http\Controllers\Api\V1\Auth\AuthController;
use App\Http\Controllers\Api\V1\Public\PublicPortalController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| REST API v1 — NU Care-LAZISNU Kabupaten Jombang
|--------------------------------------------------------------------------
| Struktur routing terpusat (Anggota 1 - Project Leader & System Admin).
| Anggota 2, 3, dan 4 menambahkan endpoint CRUD modul masing-masing pada
| grup yang sudah ditandai di bawah ini.
*/

Route::prefix('v1')->group(function () {
    // 1. Health & Public Portal Endpoints
    Route::get('/health', [PublicPortalController::class, 'health']);

    Route::prefix('public')->group(function () {
        Route::get('/bootstrap', [PublicPortalController::class, 'bootstrap']);
        Route::get('/settings', [PublicPortalController::class, 'settings']);
        Route::get('/zis-services', [PublicPortalController::class, 'zisServices']);
        Route::get('/campaigns', [PublicPortalController::class, 'campaigns']);
        Route::get('/campaigns/{slug}', [PublicPortalController::class, 'campaignDetail']);
        Route::post('/donations', [PublicPortalController::class, 'storeDonation']);
        Route::post('/prayers/{donation}/aamiin', [PublicPortalController::class, 'incrementAamiin']);
        Route::get('/news', [PublicPortalController::class, 'news']);
        Route::get('/news/{slug}', [PublicPortalController::class, 'newsDetail']);
        Route::post('/contact', [PublicPortalController::class, 'storeContactMessage']);
    });

    // 2. Autentikasi Admin (Laravel Sanctum)
    Route::prefix('auth')->group(function () {
        Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:15,1');

        Route::middleware(['auth:sanctum', 'admin.active'])->group(function () {
            Route::get('/me', [AuthController::class, 'me']);
            Route::post('/logout', [AuthController::class, 'logout']);
            Route::put('/profile', [AuthController::class, 'updateProfile']);
            Route::put('/password', [AuthController::class, 'updatePassword']);
        });
    });

    // 3. Dashboard Admin (Terproteksi Sanctum + Active Admin + RBAC Permission)
    Route::prefix('admin')
        ->middleware(['auth:sanctum', 'admin.active'])
        ->group(function () {
            // Dashboard Utama (Anggota 1)
            Route::get('/dashboard/summary', [DashboardController::class, 'summary'])
                ->middleware('permission:dashboard.view');

            // Manajemen Akun Admin (Anggota 1)
            Route::get('/users', [AdminUserController::class, 'index'])
                ->middleware('permission:users.view');
            Route::post('/users', [AdminUserController::class, 'store'])
                ->middleware('permission:users.create');
            Route::get('/users/{user}', [AdminUserController::class, 'show'])
                ->middleware('permission:users.view');
            Route::put('/users/{user}', [AdminUserController::class, 'update'])
                ->middleware('permission:users.update');
            Route::patch('/users/{user}/toggle-status', [AdminUserController::class, 'toggleStatus'])
                ->middleware('permission:users.update');
            Route::delete('/users/{user}', [AdminUserController::class, 'destroy'])
                ->middleware('permission:users.delete');

            // Role & Permission (Anggota 1)
            Route::get('/roles', [RoleController::class, 'index'])
                ->middleware('permission:roles.view');
            Route::post('/roles', [RoleController::class, 'store'])
                ->middleware('permission:roles.create');
            Route::get('/roles/{role}', [RoleController::class, 'show'])
                ->middleware('permission:roles.view');
            Route::put('/roles/{role}', [RoleController::class, 'update'])
                ->middleware('permission:roles.update');
            Route::put('/roles/{role}/permissions', [RoleController::class, 'syncPermissions'])
                ->middleware('permission:roles.update');
            Route::delete('/roles/{role}', [RoleController::class, 'destroy'])
                ->middleware('permission:roles.delete');
            Route::get('/permissions', [RoleController::class, 'permissions'])
                ->middleware('permission:roles.view');

            // Pengaturan Website (Anggota 1)
            Route::get('/settings', [SettingController::class, 'index'])
                ->middleware('permission:settings.view');
            Route::put('/settings', [SettingController::class, 'update'])
                ->middleware('permission:settings.update');

            // Log Aktivitas (Anggota 1)
            Route::get('/activity-logs', [ActivityLogController::class, 'index'])
                ->middleware('permission:activity_logs.view');
            Route::get('/activity-logs/{activityLog}', [ActivityLogController::class, 'show'])
                ->middleware('permission:activity_logs.view');

            // -----------------------------------------------------------------
            // Area Integrasi Anggota 2, 3, dan 4:
            // Tambahkan Route::apiResource(...) modul Anda di bawah ini dengan
            // middleware permission masing-masing (lihat docs/API_CONTRACT.md).
            // -----------------------------------------------------------------
        });
});
