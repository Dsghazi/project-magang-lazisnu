<?php

namespace App\Http\Controllers\Api\V1\Public;

use App\Http\Controllers\Api\V1\BaseApiController;
use App\Models\Banner;
use App\Models\Campaign;
use App\Models\ContactMessage;
use App\Models\Donation;
use App\Models\Faq;
use App\Models\Gallery;
use App\Models\ImpactStatistic;
use App\Models\News;
use App\Models\OrganizationMember;
use App\Models\OrganizationProfile;
use App\Models\WebsiteSetting;
use App\Models\ZisService;
use App\Services\ActivityLogger;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class PublicPortalController extends BaseApiController
{
    private const PAYMENT_METHODS = [
        ['id' => 'qris', 'name' => 'QRIS Instan (Semua E-Wallet & M-Banking)', 'code' => 'QRIS-LAZISNU-JBG', 'badge' => 'Otomatis'],
        ['id' => 'bsi', 'name' => 'BSI Virtual Account (Bank Syariah Indonesia)', 'code' => '88012026004591', 'badge' => 'Syariah'],
        ['id' => 'bri', 'name' => 'BRI Virtual Account', 'code' => '26215026008812', 'badge' => 'Populer'],
        ['id' => 'mandiri', 'name' => 'Mandiri Virtual Account', 'code' => '89022026001934', 'badge' => 'Instan'],
    ];

    public function health(): JsonResponse
    {
        $dbConnected = true;
        try {
            DB::connection()->getPdo();
        } catch (\Throwable) {
            $dbConnected = false;
        }

        return $this->success([
            'app' => config('app.name'),
            'status' => $dbConnected ? 'healthy' : 'degraded',
            'database' => $dbConnected ? 'connected' : 'disconnected',
            'api_version' => 'v1',
            'timestamp' => now()->toISOString(),
        ], 'Layanan API aktif.');
    }

    public function bootstrap(): JsonResponse
    {
        $settings = WebsiteSetting::getPublicMap();

        $goldPrice = (int) ($settings['zakat_gold_price_per_gram'] ?? 1500000);
        $nisabYearly = $goldPrice * 85;
        $nisabMonthly = (int) round($nisabYearly / 12);

        $campaigns = Campaign::query()
            ->where('status', 'active')
            ->with('updates')
            ->orderByDesc('is_urgent')
            ->orderByDesc('is_featured')
            ->orderBy('id')
            ->get()
            ->map(fn (Campaign $c) => $this->transformCampaign($c));

        $categories = collect(['Semua'])
            ->merge(Campaign::query()->where('status', 'active')->distinct()->pluck('category'))
            ->unique()
            ->values();

        $prayers = Donation::query()
            ->with('campaign:id,title,slug')
            ->where('status', 'verified')
            ->whereNotNull('prayer')
            ->where('prayer', '!=', '')
            ->latest('created_at')
            ->limit(10)
            ->get()
            ->map(fn (Donation $d) => [
                'id' => (string) $d->id,
                'name' => $d->is_anonymous ? 'Hamba Allah' : $d->donor_name,
                'time' => $d->created_at?->diffForHumans() ?? 'Baru saja',
                'campaign_title' => $d->campaign?->title ?? 'Program Kebaikan LAZISNU',
                'message' => $d->prayer,
                'aamiin_count' => $d->aamiin_count,
            ]);

        $news = News::query()
            ->with('category:id,name,slug')
            ->where('status', 'published')
            ->latest('published_at')
            ->limit(12)
            ->get()
            ->map(fn (News $n) => [
                'id' => $n->id,
                'slug' => $n->slug,
                'date' => ($n->published_at ?? $n->created_at)?->translatedFormat('d F Y'),
                'category' => $n->category?->name ?? 'Berita NU',
                'title' => $n->title,
                'summary' => $n->summary,
                'content' => $n->content,
                'image' => $n->image_url,
            ]);

        return $this->success([
            'settings' => $settings,
            'zakat_config' => [
                'gold_price_per_gram' => $goldPrice,
                'nisab_yearly' => $nisabYearly,
                'nisab_monthly' => $nisabMonthly,
                'fitrah_per_person' => (int) ($settings['zakat_fitrah_per_person'] ?? 45000),
                'fidyah_per_day' => (int) ($settings['zakat_fidyah_per_day'] ?? 35000),
            ],
            'banners' => Banner::query()->where('is_active', true)->orderBy('sort_order')->get(),
            'statistics' => ImpactStatistic::query()->where('is_active', true)->orderBy('sort_order')->get(),
            'zis_services' => ZisService::query()->where('is_active', true)->orderBy('sort_order')->get(),
            'categories' => $categories,
            'campaigns' => $campaigns,
            'prayers' => $prayers,
            'news' => $news,
            'payment_methods' => self::PAYMENT_METHODS,
            'galleries' => Gallery::query()->where('is_active', true)->latest('id')->limit(12)->get(),
            'organization_profiles' => OrganizationProfile::query()->get()->keyBy('section_key'),
            'organization_members' => OrganizationMember::query()->where('is_active', true)->orderBy('sort_order')->get(),
            'faqs' => Faq::query()->where('is_active', true)->orderBy('sort_order')->get(),
        ], 'Data portal publik berhasil dimuat.');
    }

    public function settings(): JsonResponse
    {
        $settings = WebsiteSetting::getPublicMap();
        $goldPrice = (int) ($settings['zakat_gold_price_per_gram'] ?? 1500000);

        return $this->success([
            'settings' => $settings,
            'zakat_config' => [
                'gold_price_per_gram' => $goldPrice,
                'nisab_yearly' => $goldPrice * 85,
                'nisab_monthly' => (int) round(($goldPrice * 85) / 12),
                'fitrah_per_person' => (int) ($settings['zakat_fitrah_per_person'] ?? 45000),
                'fidyah_per_day' => (int) ($settings['zakat_fidyah_per_day'] ?? 35000),
            ],
        ]);
    }

    public function campaigns(Request $request): JsonResponse
    {
        $query = Campaign::query()->where('status', 'active')->with('updates');

        if ($category = trim((string) $request->query('category', ''))) {
            if ($category !== 'Semua') {
                $query->where('category', $category);
            }
        }

        if ($search = trim((string) $request->query('search', ''))) {
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                    ->orWhere('location', 'like', "%{$search}%")
                    ->orWhere('category', 'like', "%{$search}%");
            });
        }

        if ($request->boolean('urgent')) {
            $query->where('is_urgent', true);
        }

        $campaigns = $query->orderByDesc('is_urgent')->orderBy('id')->get()
            ->map(fn (Campaign $c) => $this->transformCampaign($c));

        return $this->success($campaigns);
    }

    public function campaignDetail(string $slug): JsonResponse
    {
        $campaign = Campaign::query()
            ->where('slug', $slug)
            ->with(['updates', 'donations' => fn ($q) => $q->where('status', 'verified')->latest('created_at')->limit(15)])
            ->first();

        if (! $campaign) {
            return $this->error('Kampanye tidak ditemukan.', 404);
        }

        $data = $this->transformCampaign($campaign);
        $data['recent_donors'] = $campaign->donations->map(fn (Donation $d) => [
            'id' => $d->id,
            'name' => $d->is_anonymous ? 'Hamba Allah' : $d->donor_name,
            'amount' => $d->amount,
            'time' => $d->created_at?->diffForHumans() ?? 'Baru saja',
            'prayer' => $d->prayer,
        ])->values();

        return $this->success($data);
    }

    public function storeDonation(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'campaign_slug' => ['required', 'string', 'exists:campaigns,slug'],
            'amount' => ['required', 'integer', 'min:10000'],
            'payment_method' => ['required', 'string', 'max:40'],
            'donor_name' => ['nullable', 'string', 'max:150'],
            'is_anonymous' => ['sometimes', 'boolean'],
            'donor_whatsapp' => ['nullable', 'string', 'max:30'],
            'donor_email' => ['nullable', 'email', 'max:150'],
            'prayer' => ['nullable', 'string', 'max:1000'],
        ]);

        $campaign = Campaign::query()->where('slug', $validated['campaign_slug'])->firstOrFail();
        $method = collect(self::PAYMENT_METHODS)->firstWhere('id', $validated['payment_method'])
            ?? self::PAYMENT_METHODS[0];

        $isAnon = (bool) ($validated['is_anonymous'] ?? false);
        $rawName = trim((string) ($validated['donor_name'] ?? ''));
        $finalName = ($isAnon || $rawName === '') ? 'Hamba Allah' : $rawName;

        $invoiceNumber = 'BSZ-JBG-'.random_int(100000, 999999);
        while (Donation::query()->where('invoice_number', $invoiceNumber)->exists()) {
            $invoiceNumber = 'BSZ-JBG-'.random_int(100000, 999999);
        }

        $donation = DB::transaction(function () use ($campaign, $validated, $method, $isAnon, $finalName, $invoiceNumber) {
            $created = Donation::query()->create([
                'invoice_number' => $invoiceNumber,
                'campaign_id' => $campaign->id,
                'donor_name' => $finalName,
                'is_anonymous' => $isAnon,
                'donor_whatsapp' => $validated['donor_whatsapp'] ?? null,
                'donor_email' => $validated['donor_email'] ?? null,
                'amount' => $validated['amount'],
                'payment_method' => $method['id'],
                'payment_method_name' => $method['name'],
                'prayer' => $validated['prayer'] ?? null,
                'aamiin_count' => ! empty($validated['prayer']) ? 1 : 0,
                'status' => 'verified',
                'verified_at' => now(),
            ]);

            $campaign->increment('collected_amount', $validated['amount']);
            $campaign->increment('donors_count');

            return $created;
        });

        ActivityLogger::record(
            action: 'public_donation',
            module: 'donations',
            description: "Donasi masuk {$invoiceNumber} sebesar Rp ".number_format($donation->amount, 0, ',', '.')." untuk {$campaign->title}.",
            subject: $donation,
            properties: [
                'invoice_number' => $invoiceNumber,
                'amount' => $donation->amount,
                'campaign_slug' => $campaign->slug,
            ],
            request: $request,
        );

        return $this->success([
            'id' => $donation->id,
            'trx_id' => $donation->invoice_number,
            'date' => $donation->created_at?->translatedFormat('d M Y'),
            'campaign_slug' => $campaign->slug,
            'campaign_title' => $campaign->title,
            'amount' => $donation->amount,
            'donor_name' => $donation->donor_name,
            'method_name' => $donation->payment_method_name,
            'whatsapp' => $donation->donor_whatsapp ?? '-',
            'prayer' => $donation->prayer,
        ], 'Alhamdulillah, donasi Anda telah diterima.', 201);
    }

    public function incrementAamiin(Donation $donation): JsonResponse
    {
        $donation->increment('aamiin_count');
        $donation->refresh();

        return $this->success([
            'id' => (string) $donation->id,
            'aamiin_count' => $donation->aamiin_count,
        ], 'Aamiin Ya Rabbal Alamin.');
    }

    public function news(Request $request): JsonResponse
    {
        $query = News::query()->with('category:id,name,slug')->where('status', 'published');

        if ($category = trim((string) $request->query('category', ''))) {
            $query->whereHas('category', fn ($q) => $q->where('slug', $category)->orWhere('name', $category));
        }

        $items = $query->latest('published_at')->get()->map(fn (News $n) => [
            'id' => $n->id,
            'slug' => $n->slug,
            'date' => ($n->published_at ?? $n->created_at)?->translatedFormat('d F Y'),
            'category' => $n->category?->name ?? 'Berita NU',
            'title' => $n->title,
            'summary' => $n->summary,
            'content' => $n->content,
            'image' => $n->image_url,
        ]);

        return $this->success($items);
    }

    public function newsDetail(string $slug): JsonResponse
    {
        $news = News::query()->with(['category:id,name,slug', 'author:id,name'])->where('slug', $slug)->first();

        if (! $news) {
            return $this->error('Berita tidak ditemukan.', 404);
        }

        return $this->success([
            'id' => $news->id,
            'slug' => $news->slug,
            'date' => ($news->published_at ?? $news->created_at)?->translatedFormat('d F Y'),
            'category' => $news->category?->name ?? 'Berita NU',
            'author' => $news->author?->name ?? 'Tim Redaksi LAZISNU Jombang',
            'title' => $news->title,
            'summary' => $news->summary,
            'content' => $news->content,
            'image' => $news->image_url,
        ]);
    }

    public function zisServices(): JsonResponse
    {
        return $this->success(
            ZisService::query()->where('is_active', true)->orderBy('sort_order')->get()
        );
    }

    public function storeContactMessage(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:150'],
            'email' => ['nullable', 'email', 'max:150'],
            'phone' => ['nullable', 'string', 'max:30'],
            'subject' => ['required', 'string', 'max:180'],
            'message' => ['required', 'string', 'max:2000'],
        ]);

        $msg = ContactMessage::query()->create($validated);

        return $this->success($msg, 'Terima kasih, pesan Anda telah kami terima.', 201);
    }

    private function transformCampaign(Campaign $c): array
    {
        return [
            'id' => $c->slug,
            'numeric_id' => $c->id,
            'slug' => $c->slug,
            'title' => $c->title,
            'category' => $c->category,
            'location' => $c->location,
            'collected' => $c->collected_amount,
            'target' => $c->target_amount,
            'donors_count' => $c->donors_count,
            'days_left' => $c->days_left,
            'urgent' => $c->is_urgent,
            'badge' => $c->badge ?? 'Terverifikasi',
            'image' => $c->image_url,
            'story' => $c->story,
            'updates' => $c->updates->map(fn ($u) => [
                'date' => $u->published_at?->translatedFormat('d M Y'),
                'title' => $u->title,
                'content' => $u->content,
            ])->values(),
        ];
    }
}
