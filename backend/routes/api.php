<?php

use App\Http\Controllers\Api\V1\Admin\ActivityLogController;
use App\Http\Controllers\Api\V1\Admin\AdminUserController;
use App\Http\Controllers\Api\V1\Admin\CampaignController;
use App\Http\Controllers\Api\V1\Admin\ContactMessageController;
use App\Http\Controllers\Api\V1\Admin\ContentController;
use App\Http\Controllers\Api\V1\Admin\DashboardController;
use App\Http\Controllers\Api\V1\Admin\DonationController;
use App\Http\Controllers\Api\V1\Admin\DonorController;
use App\Http\Controllers\Api\V1\Admin\FaqController;
use App\Http\Controllers\Api\V1\Admin\PublicationController;
use App\Http\Controllers\Api\V1\Admin\RoleController;
use App\Http\Controllers\Api\V1\Admin\SettingController;
use App\Http\Controllers\Api\V1\Admin\ZisConfigController;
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
        Route::post('/donations/{invoiceNumber}/cancel', [PublicPortalController::class, 'cancelDonation'])->middleware('auth:sanctum');
        Route::get('/donations/{invoiceNumber}', [PublicPortalController::class, 'showDonation']);
        Route::post('/donations/{invoiceNumber}/confirm-payment', [PublicPortalController::class, 'confirmPayment']);
        Route::post('/prayers/{donation}/aamiin', [PublicPortalController::class, 'incrementAamiin']);
        Route::get('/news', [PublicPortalController::class, 'news']);
        Route::get('/news/{slug}', [PublicPortalController::class, 'newsDetail']);
        Route::get('/faqs', [PublicPortalController::class, 'faqs']);
        Route::get('/contact-responses', [PublicPortalController::class, 'contactResponses']);
        Route::post('/contact', [PublicPortalController::class, 'storeContactMessage']);
        Route::post('/donors/register', [PublicPortalController::class, 'registerDonor']);
        Route::post('/donors/login', [PublicPortalController::class, 'loginDonor'])->middleware('throttle:15,1');

        Route::middleware('auth:sanctum')->prefix('donors')->group(function () {
            Route::get('/me', [PublicPortalController::class, 'donorMe']);
            Route::put('/profile', [PublicPortalController::class, 'updateDonorProfile']);
            Route::post('/profile', [PublicPortalController::class, 'updateDonorProfile']);
            Route::post('/avatar', [PublicPortalController::class, 'uploadDonorAvatar']);
            Route::delete('/avatar', [PublicPortalController::class, 'deleteDonorAvatar']);
            Route::put('/password', [PublicPortalController::class, 'updateDonorPassword']);
            Route::post('/logout', [PublicPortalController::class, 'logoutDonor']);
        });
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

            // Layanan ZIS & Kalkulator (Modul 2)
            Route::get('/zis-services', [ZisConfigController::class, 'index'])
                ->middleware('permission:zis.manage');
            Route::put('/zis-services/{zisService}', [ZisConfigController::class, 'update'])
                ->middleware('permission:zis.manage');

            // Program Donasi / Kampanye (Modul 3)
            Route::get('/campaigns', [CampaignController::class, 'index'])
                ->middleware('permission:campaigns.manage');
            Route::post('/campaigns', [CampaignController::class, 'store'])
                ->middleware('permission:campaigns.manage');
            Route::put('/campaigns/{campaign}', [CampaignController::class, 'update'])
                ->middleware('permission:campaigns.manage');
            Route::delete('/campaigns/{campaign}', [CampaignController::class, 'destroy'])
                ->middleware('permission:campaigns.manage');
            Route::post('/campaigns/{campaign}/updates', [CampaignController::class, 'addUpdate'])
                ->middleware('permission:campaigns.manage');
            Route::post('/campaigns/upload-image', [CampaignController::class, 'uploadImage'])
                ->middleware('permission:campaigns.manage');

            // Transaksi Donasi & Konfirmasi Pembayaran (Modul 4)
            Route::get('/donations', [DonationController::class, 'index'])
                ->middleware('permission:donations.manage');
            Route::get('/donations/{donation}', [DonationController::class, 'show'])
                ->middleware('permission:donations.manage');
            Route::post('/donations/{donation}/verify', [DonationController::class, 'verify'])
                ->middleware('permission:donations.manage');
            Route::post('/donations/{donation}/reject', [DonationController::class, 'reject'])
                ->middleware('permission:donations.manage');

            // Data Donatur Terdaftar
            Route::get('/donors', [DonorController::class, 'index'])
                ->middleware('permission:donations.manage');
            Route::get('/donors/{user}', [DonorController::class, 'show'])
                ->middleware('permission:donations.manage');
            Route::patch('/donors/{user}/toggle-status', [DonorController::class, 'toggleStatus'])
                ->middleware('permission:donations.manage');

            // Publikasi: Berita, Kategori & Galeri Foto/Video (Modul 5)
            Route::get('/news', [PublicationController::class, 'indexNews'])
                ->middleware('permission:news.manage');
            Route::post('/news', [PublicationController::class, 'storeNews'])
                ->middleware('permission:news.manage');
            Route::put('/news/{news}', [PublicationController::class, 'updateNews'])
                ->middleware('permission:news.manage');
            Route::delete('/news/{news}', [PublicationController::class, 'destroyNews'])
                ->middleware('permission:news.manage');

            Route::get('/news-categories', [PublicationController::class, 'indexCategories'])
                ->middleware('permission:news.manage');
            Route::post('/news-categories', [PublicationController::class, 'storeCategory'])
                ->middleware('permission:news.manage');
            Route::put('/news-categories/{newsCategory}', [PublicationController::class, 'updateCategory'])
                ->middleware('permission:news.manage');
            Route::delete('/news-categories/{newsCategory}', [PublicationController::class, 'destroyCategory'])
                ->middleware('permission:news.manage');

            Route::get('/galleries', [PublicationController::class, 'indexGalleries'])
                ->middleware('permission:galleries.manage');
            Route::post('/galleries', [PublicationController::class, 'storeGallery'])
                ->middleware('permission:galleries.manage');
            Route::put('/galleries/{gallery}', [PublicationController::class, 'updateGallery'])
                ->middleware('permission:galleries.manage');
            Route::delete('/galleries/{gallery}', [PublicationController::class, 'destroyGallery'])
                ->middleware('permission:galleries.manage');
            Route::post('/publications/upload-image', [PublicationController::class, 'uploadImage'])
                ->middleware('permission:news.manage');

            // Tentang Kami, Struktur, Banner & Statistik Dampak (Modul 6)
            Route::get('/content', [ContentController::class, 'index'])
                ->middleware('permission:content.manage');
            Route::put('/content/profiles/{sectionKey}', [ContentController::class, 'updateProfile'])
                ->middleware('permission:content.manage');
            Route::post('/content/members', [ContentController::class, 'storeMember'])
                ->middleware('permission:content.manage');
            Route::put('/content/members/{organizationMember}', [ContentController::class, 'updateMember'])
                ->middleware('permission:content.manage');
            Route::delete('/content/members/{organizationMember}', [ContentController::class, 'destroyMember'])
                ->middleware('permission:content.manage');
            Route::post('/content/banners', [ContentController::class, 'storeBanner'])
                ->middleware('permission:banners.manage');
            Route::put('/content/banners/{banner}', [ContentController::class, 'updateBanner'])
                ->middleware('permission:banners.manage');
            Route::post('/content/upload-image', [ContentController::class, 'uploadBannerImage'])
                ->middleware('permission:banners.manage');
            Route::delete('/content/banners/{banner}', [ContentController::class, 'destroyBanner'])
                ->middleware('permission:banners.manage');
            Route::post('/content/statistics', [ContentController::class, 'storeStatistic'])
                ->middleware('permission:statistics.manage');
            Route::put('/content/statistics/{impactStatistic}', [ContentController::class, 'updateStatistic'])
                ->middleware('permission:statistics.manage');
            Route::delete('/content/statistics/{impactStatistic}', [ContentController::class, 'destroyStatistic'])
                ->middleware('permission:statistics.manage');

            // Pesan Kontak Masuk (Modul 7)
            Route::get('/contact-messages', [ContactMessageController::class, 'index'])
                ->middleware('permission:content.manage');
            Route::post('/contact-messages/{contactMessage}/reply', [ContactMessageController::class, 'reply'])
                ->middleware('permission:content.manage');
            Route::patch('/contact-messages/{contactMessage}/status', [ContactMessageController::class, 'updateStatus'])
                ->middleware('permission:content.manage');
            Route::delete('/contact-messages/{contactMessage}', [ContactMessageController::class, 'destroy'])
                ->middleware('permission:content.manage');

            // Manajemen FAQ
            Route::get('/faqs', [FaqController::class, 'index'])
                ->middleware('permission:content.manage');
            Route::post('/faqs', [FaqController::class, 'store'])
                ->middleware('permission:content.manage');
            Route::put('/faqs/{faq}', [FaqController::class, 'update'])
                ->middleware('permission:content.manage');
            Route::delete('/faqs/{faq}', [FaqController::class, 'destroy'])
                ->middleware('permission:content.manage');
        });
});
