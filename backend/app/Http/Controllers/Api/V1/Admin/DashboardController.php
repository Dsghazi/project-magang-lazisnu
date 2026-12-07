<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Api\V1\BaseApiController;
use App\Models\ActivityLog;
use App\Models\Banner;
use App\Models\Campaign;
use App\Models\ContactMessage;
use App\Models\Donation;
use App\Models\Gallery;
use App\Models\News;
use App\Models\Role;
use App\Models\User;
use App\Models\WebsiteSetting;
use App\Models\ZisService;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;

class DashboardController extends BaseApiController
{
    public function summary(): JsonResponse
    {
        $totalCollected = (int) Campaign::query()->sum('collected_amount');
        $totalTarget = (int) Campaign::query()->sum('target_amount');
        $totalDonations = Donation::query()->count();
        $verifiedDonations = Donation::query()->where('status', 'verified')->count();
        $pendingDonations = Donation::query()->where('status', 'pending')->count();
        $activeCampaigns = Campaign::query()->where('status', 'active')->count();
        $totalNews = News::query()->where('status', 'published')->count();
        $totalAdmins = User::query()->where('user_type', 'admin')->count();
        $activeAdmins = User::query()->where('user_type', 'admin')->where('is_active', true)->count();
        $totalDonors = (int) Campaign::query()->sum('donors_count');
        $unreadMessages = ContactMessage::query()->where('status', 'unread')->count();
        $totalZisServices = ZisService::query()->where('is_active', true)->count();

        // Monthly trend (last 6 months, DB-agnostic for MySQL & SQLite)
        $startMonth = Carbon::now()->startOfMonth()->subMonths(5);
        $recentDonationRows = Donation::query()
            ->where('status', 'verified')
            ->where('created_at', '>=', $startMonth)
            ->get(['amount', 'created_at']);

        $monthlyMap = [];
        for ($i = 5; $i >= 0; $i--) {
            $month = Carbon::now()->startOfMonth()->subMonths($i);
            $key = $month->format('Y-m');
            $monthlyMap[$key] = [
                'month' => $month->translatedFormat('M Y'),
                'key' => $key,
                'total' => 0,
                'count' => 0,
            ];
        }

        foreach ($recentDonationRows as $row) {
            $key = Carbon::parse($row->created_at)->format('Y-m');
            if (isset($monthlyMap[$key])) {
                $monthlyMap[$key]['total'] += (int) $row->amount;
                $monthlyMap[$key]['count'] += 1;
            }
        }

        // Category breakdown
        $categoryBreakdown = Campaign::query()
            ->get(['category', 'collected_amount', 'target_amount', 'donors_count'])
            ->groupBy('category')
            ->map(function ($items, $category) {
                $collected = (int) $items->sum('collected_amount');
                $target = (int) $items->sum('target_amount');

                return [
                    'category' => $category,
                    'campaigns_count' => $items->count(),
                    'collected_amount' => $collected,
                    'target_amount' => $target,
                    'donors_count' => (int) $items->sum('donors_count'),
                    'percentage' => $target > 0 ? min(100, (int) round(($collected / $target) * 100)) : 0,
                ];
            })
            ->values();

        $recentDonations = Donation::query()
            ->with('campaign:id,title,slug,category')
            ->latest('created_at')
            ->limit(6)
            ->get()
            ->map(fn (Donation $d) => [
                'id' => $d->id,
                'invoice_number' => $d->invoice_number,
                'donor_name' => $d->is_anonymous ? 'Hamba Allah' : $d->donor_name,
                'amount' => $d->amount,
                'payment_method_name' => $d->payment_method_name,
                'status' => $d->status,
                'zis_type' => $d->zis_type,
                'zis_service_name' => $d->zis_service_name,
                'payment_confirmed_at' => $d->payment_confirmed_at?->toISOString(),
                'campaign_title' => $d->zis_service_name ?: $d->campaign?->title,
                'created_at' => $d->created_at?->toISOString(),
            ]);

        $verifiedRows = Donation::query()->where('status', 'verified')->get(['zis_type', 'amount']);
        $zisBreakdown = [
            'zakat_fitrah' => (int) $verifiedRows->where('zis_type', 'zakat_fitrah')->sum('amount'),
            'zakat_maal' => (int) $verifiedRows->where('zis_type', 'zakat_maal')->sum('amount'),
            'sedekah' => (int) $verifiedRows->where('zis_type', 'sedekah')->sum('amount'),
            'fidyah' => (int) $verifiedRows->where('zis_type', 'fidyah')->sum('amount'),
            'program_donasi' => (int) $verifiedRows->whereNull('zis_type')->sum('amount'),
        ];

        $recentActivities = ActivityLog::query()
            ->with('user:id,name,email')
            ->latest('created_at')
            ->limit(8)
            ->get()
            ->map(fn (ActivityLog $log) => [
                'id' => $log->id,
                'action' => $log->action,
                'module' => $log->module,
                'description' => $log->description,
                'ip_address' => $log->ip_address,
                'user' => $log->user ? [
                    'id' => $log->user->id,
                    'name' => $log->user->name,
                    'email' => $log->user->email,
                ] : null,
                'created_at' => $log->created_at?->toISOString(),
            ]);

        $moduleOverview = [
            [
                'owner' => 'Anggota 1',
                'title' => 'Sistem & Administrasi',
                'status' => 'Aktif & Terintegrasi',
                'metrics' => [
                    ['label' => 'Akun Admin', 'value' => $totalAdmins],
                    ['label' => 'Role RBAC', 'value' => Role::query()->count()],
                    ['label' => 'Pengaturan', 'value' => WebsiteSetting::query()->count()],
                ],
            ],
            [
                'owner' => 'Anggota 2',
                'title' => 'Homepage & Layanan ZIS',
                'status' => 'Skema & Starter Siap',
                'metrics' => [
                    ['label' => 'Layanan ZIS', 'value' => $totalZisServices],
                    ['label' => 'Banner Hero', 'value' => Banner::query()->where('is_active', true)->count()],
                ],
            ],
            [
                'owner' => 'Anggota 3',
                'title' => 'Donasi & Donatur',
                'status' => 'Skema & Starter Siap',
                'metrics' => [
                    ['label' => 'Kampanye Aktif', 'value' => $activeCampaigns],
                    ['label' => 'Transaksi', 'value' => $totalDonations],
                ],
            ],
            [
                'owner' => 'Anggota 4',
                'title' => 'Konten & Publikasi',
                'status' => 'Skema & Starter Siap',
                'metrics' => [
                    ['label' => 'Berita', 'value' => $totalNews],
                    ['label' => 'Galeri', 'value' => Gallery::query()->count()],
                    ['label' => 'Pesan Baru', 'value' => $unreadMessages],
                ],
            ],
        ];

        return $this->success([
            'kpis' => [
                'total_collected' => $totalCollected,
                'total_target' => $totalTarget,
                'collection_progress' => $totalTarget > 0 ? min(100, (int) round(($totalCollected / $totalTarget) * 100)) : 0,
                'total_donations' => $totalDonations,
                'verified_donations' => $verifiedDonations,
                'pending_donations' => $pendingDonations,
                'waiting_confirmation' => Donation::query()->where('status', 'pending')->whereNotNull('payment_confirmed_at')->count(),
                'active_campaigns' => $activeCampaigns,
                'total_donors' => $totalDonors,
                'total_news' => $totalNews,
                'total_admins' => $totalAdmins,
                'active_admins' => $activeAdmins,
                'unread_messages' => $unreadMessages,
                'total_zis_services' => $totalZisServices,
            ],
            'zis_breakdown' => $zisBreakdown,
            'monthly_trend' => array_values($monthlyMap),
            'category_breakdown' => $categoryBreakdown,
            'recent_donations' => $recentDonations,
            'recent_activities' => $recentActivities,
            'module_overview' => $moduleOverview,
        ], 'Ringkasan dashboard berhasil dimuat.');
    }
}
