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
use Illuminate\Http\Request;

class DashboardController extends BaseApiController
{
    public function summary(Request $request): JsonResponse
    {
        $totalCollected = (int) Campaign::query()->sum('collected_amount');
        $totalTarget = (int) Campaign::query()->sum('target_amount');
        $totalDonations = Donation::query()->count();
        $verifiedDonations = Donation::query()->where('status', 'verified')->count();
        $pendingDonations = Donation::query()->where('status', 'pending')->count();
        $rejectedDonations = Donation::query()->where('status', 'rejected')->count();
        $activeCampaigns = Campaign::query()->where('status', 'active')->count();
        $totalNews = News::query()->where('status', 'published')->count();
        $totalAdmins = User::query()->where('user_type', 'admin')->count();
        $activeAdmins = User::query()->where('user_type', 'admin')->where('is_active', true)->count();
        $registeredDonors = User::query()->where('user_type', 'donor')->count();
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

        // Full verified donations dataset for yearly/monthly revenue charts & analytics
        $allVerified = Donation::query()
            ->where('status', 'verified')
            ->get([
                'id',
                'user_id',
                'donor_name',
                'donor_email',
                'donor_whatsapp',
                'is_anonymous',
                'amount',
                'zis_type',
                'payment_method',
                'payment_method_name',
                'created_at',
            ]);

        $filterZisType = trim((string) $request->query('zis_type', 'all'));
        $chartVerified = $allVerified->filter(function ($d) use ($filterZisType) {
            if ($filterZisType === '' || $filterZisType === 'all') {
                return true;
            }
            if ($filterZisType === 'program_donasi') {
                return empty($d->zis_type);
            }

            return $d->zis_type === $filterZisType;
        });

        $currentYear = Carbon::now()->year;
        $yearsFromData = $allVerified
            ->map(fn ($d) => Carbon::parse($d->created_at)->year)
            ->push($currentYear)
            ->unique()
            ->sortDesc()
            ->values();

        $selectedYear = (int) $request->integer('year', $currentYear);
        if (! $yearsFromData->contains($selectedYear)) {
            $selectedYear = $currentYear;
        }

        // 12-month revenue series for selected year
        $monthlyByYear = [];
        for ($m = 1; $m <= 12; $m++) {
            $dt = Carbon::create($selectedYear, $m, 1);
            $monthlyByYear[$m] = [
                'month' => $dt->translatedFormat('M'),
                'month_number' => $m,
                'key' => $dt->format('Y-m'),
                'total' => 0,
                'count' => 0,
            ];
        }

        foreach ($chartVerified as $row) {
            $dt = Carbon::parse($row->created_at);
            if ($dt->year === $selectedYear) {
                $m = $dt->month;
                $monthlyByYear[$m]['total'] += (int) $row->amount;
                $monthlyByYear[$m]['count'] += 1;
            }
        }

        // Yearly revenue series (last 5 years minimum or all years present)
        $minYear = min($yearsFromData->min() ?? $currentYear, $currentYear - 4);
        $yearlyMap = [];
        for ($y = $minYear; $y <= $currentYear; $y++) {
            $yearlyMap[$y] = [
                'year' => $y,
                'label' => (string) $y,
                'total' => 0,
                'count' => 0,
            ];
        }
        foreach ($chartVerified as $row) {
            $y = Carbon::parse($row->created_at)->year;
            if (! isset($yearlyMap[$y])) {
                $yearlyMap[$y] = [
                    'year' => $y,
                    'label' => (string) $y,
                    'total' => 0,
                    'count' => 0,
                ];
            }
            $yearlyMap[$y]['total'] += (int) $row->amount;
            $yearlyMap[$y]['count'] += 1;
        }
        ksort($yearlyMap);

        // Analytics: Conversion, Average, MoM & YoY growth
        $conversionRate = $totalDonations > 0
            ? round(($verifiedDonations / $totalDonations) * 100, 1)
            : 0.0;
        $verifiedTotalSum = (int) $allVerified->sum('amount');
        $averageDonation = $verifiedDonations > 0
            ? (int) round($verifiedTotalSum / $verifiedDonations)
            : 0;
        $highestDonation = (int) ($allVerified->max('amount') ?? 0);

        $thisMonthStart = Carbon::now()->startOfMonth();
        $lastMonthStart = Carbon::now()->startOfMonth()->subMonth();
        $thisMonthTotal = (int) $allVerified
            ->filter(fn ($d) => Carbon::parse($d->created_at)->gte($thisMonthStart))
            ->sum('amount');
        $lastMonthTotal = (int) $allVerified
            ->filter(function ($d) use ($lastMonthStart, $thisMonthStart) {
                $dt = Carbon::parse($d->created_at);
                return $dt->gte($lastMonthStart) && $dt->lt($thisMonthStart);
            })
            ->sum('amount');
        $momGrowth = $lastMonthTotal > 0
            ? round((($thisMonthTotal - $lastMonthTotal) / $lastMonthTotal) * 100, 1)
            : null;

        $thisYearTotal = (int) $allVerified
            ->filter(fn ($d) => Carbon::parse($d->created_at)->year === $currentYear)
            ->sum('amount');
        $lastYearTotal = (int) $allVerified
            ->filter(fn ($d) => Carbon::parse($d->created_at)->year === ($currentYear - 1))
            ->sum('amount');
        $yoyGrowth = $lastYearTotal > 0
            ? round((($thisYearTotal - $lastYearTotal) / $lastYearTotal) * 100, 1)
            : null;

        // Payment method breakdown
        $paymentBreakdown = $allVerified
            ->groupBy('payment_method')
            ->map(function ($items, $methodKey) use ($verifiedTotalSum) {
                $sum = (int) $items->sum('amount');
                $first = $items->first();

                return [
                    'method' => $methodKey ?: 'lainnya',
                    'name' => $first?->payment_method_name ?: strtoupper((string) $methodKey),
                    'count' => $items->count(),
                    'total' => $sum,
                    'share_percent' => $verifiedTotalSum > 0 ? round(($sum / $verifiedTotalSum) * 100, 1) : 0.0,
                ];
            })
            ->sortByDesc('total')
            ->values();

        // Top 5 verified non-anonymous donors
        $topDonors = $allVerified
            ->filter(fn ($d) => ! $d->is_anonymous && $d->donor_name && $d->donor_name !== 'Hamba Allah')
            ->groupBy(function ($d) {
                if ($d->user_id) {
                    return 'user:'.$d->user_id;
                }
                if ($d->donor_email) {
                    return 'email:'.strtolower($d->donor_email);
                }

                return 'name:'.strtolower(trim($d->donor_name));
            })
            ->map(function ($items) {
                $first = $items->first();

                return [
                    'name' => $first->donor_name,
                    'email' => $first->donor_email,
                    'phone' => $first->donor_whatsapp,
                    'total_amount' => (int) $items->sum('amount'),
                    'transactions_count' => $items->count(),
                    'is_registered' => ! empty($first->user_id),
                ];
            })
            ->sortByDesc('total_amount')
            ->take(5)
            ->values();

        // Active campaigns needing attention (<= 14 days left & < 50% funded)
        $campaignsNeedingAttention = Campaign::query()
            ->where('status', 'active')
            ->where('days_left', '<=', 14)
            ->get(['id', 'slug', 'title', 'category', 'days_left', 'collected_amount', 'target_amount'])
            ->map(function (Campaign $c) {
                $pct = $c->target_amount > 0
                    ? min(100, (int) round(($c->collected_amount / $c->target_amount) * 100))
                    : 0;

                return [
                    'id' => $c->id,
                    'slug' => $c->slug,
                    'title' => $c->title,
                    'category' => $c->category,
                    'days_left' => (int) $c->days_left,
                    'collected_amount' => (int) $c->collected_amount,
                    'target_amount' => (int) $c->target_amount,
                    'percentage' => $pct,
                ];
            })
            ->filter(fn ($c) => $c['percentage'] < 50)
            ->sortBy('days_left')
            ->take(5)
            ->values();

        // Routine donors who haven't donated this month
        $donatedThisMonthUserIds = Donation::query()
            ->whereNotNull('user_id')
            ->whereIn('status', ['verified', 'pending'])
            ->where('created_at', '>=', $thisMonthStart)
            ->pluck('user_id')
            ->unique()
            ->all();

        $routineDonorsPending = User::query()
            ->where('user_type', 'donor')
            ->where('is_active', true)
            ->where('monthly_donation_amount', '>', 0)
            ->when(count($donatedThisMonthUserIds) > 0, fn ($q) => $q->whereNotIn('id', $donatedThisMonthUserIds))
            ->orderByDesc('monthly_donation_amount')
            ->limit(5)
            ->get(['id', 'name', 'phone', 'email', 'monthly_donation_amount'])
            ->map(fn (User $u) => [
                'id' => $u->id,
                'name' => $u->name,
                'phone' => $u->phone,
                'email' => str_ends_with((string) $u->email, '@donatur.lazisnujombang.local') ? null : $u->email,
                'monthly_donation_amount' => (int) $u->monthly_donation_amount,
            ])
            ->values();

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

        $zisBreakdown = [
            'zakat_fitrah' => (int) $allVerified->where('zis_type', 'zakat_fitrah')->sum('amount'),
            'zakat_maal' => (int) $allVerified->where('zis_type', 'zakat_maal')->sum('amount'),
            'sedekah' => (int) $allVerified->where('zis_type', 'sedekah')->sum('amount'),
            'fidyah' => (int) $allVerified->where('zis_type', 'fidyah')->sum('amount'),
            'program_donasi' => (int) $allVerified->whereNull('zis_type')->sum('amount'),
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
                'rejected_donations' => $rejectedDonations,
                'waiting_confirmation' => Donation::query()->where('status', 'pending')->whereNotNull('payment_confirmed_at')->count(),
                'active_campaigns' => $activeCampaigns,
                'total_donors' => $totalDonors,
                'registered_donors' => $registeredDonors,
                'total_news' => $totalNews,
                'total_admins' => $totalAdmins,
                'active_admins' => $activeAdmins,
                'unread_messages' => $unreadMessages,
                'total_zis_services' => $totalZisServices,
            ],
            'zis_breakdown' => $zisBreakdown,
            'monthly_trend' => array_values($monthlyMap),
            'selected_year' => $selectedYear,
            'available_years' => $yearsFromData,
            'monthly_by_year' => array_values($monthlyByYear),
            'yearly_trend' => array_values($yearlyMap),
            'analytics' => [
                'conversion_rate' => $conversionRate,
                'average_donation' => $averageDonation,
                'highest_donation' => $highestDonation,
                'mom_growth_percent' => $momGrowth,
                'this_month_total' => $thisMonthTotal,
                'last_month_total' => $lastMonthTotal,
                'yoy_growth_percent' => $yoyGrowth,
                'this_year_total' => $thisYearTotal,
                'last_year_total' => $lastYearTotal,
                'payment_method_breakdown' => $paymentBreakdown,
                'top_donors' => $topDonors,
                'campaigns_needing_attention' => $campaignsNeedingAttention,
                'routine_donors_pending_this_month' => $routineDonorsPending,
            ],
            'category_breakdown' => $categoryBreakdown,
            'recent_donations' => $recentDonations,
            'recent_activities' => $recentActivities,
            'module_overview' => $moduleOverview,
        ], 'Ringkasan dashboard berhasil dimuat.');
    }
}
