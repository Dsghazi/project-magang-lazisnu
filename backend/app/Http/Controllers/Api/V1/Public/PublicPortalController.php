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
use App\Models\NewsCategory;
use App\Models\OrganizationMember;
use App\Models\OrganizationProfile;
use App\Models\User;
use App\Models\WebsiteSetting;
use App\Models\ZisService;
use App\Services\ActivityLogger;
use App\Services\DonorNotificationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class PublicPortalController extends BaseApiController
{
    private const UNIQUE_CODE_PAYMENT_METHODS = ['qris', 'bsi', 'bri', 'mandiri', 'bca'];

    private const PAYMENT_METHODS = [
        [
            'id' => 'rekening_lazisnu', 'type' => 'bank_transfer', 'name' => 'Rekening LAZISNU',
            'badge' => 'Transfer Bank', 'accounts' => [
                ['id' => 'lazisnu-bsi', 'bank' => 'BSI', 'code' => '7019992211', 'holder' => 'LAZISNU PCNU Jombang'],
                ['id' => 'lazisnu-bri', 'bank' => 'BRI', 'code' => '3651-01-000005-56-7', 'holder' => 'LAZISNU PCNU Jombang'],
            ],
        ],
        [
            'id' => 'rekening_program', 'type' => 'bank_transfer', 'name' => 'Rekening Program',
            'badge' => 'Transfer Program', 'accounts' => [],
        ],
        [
            'id' => 'qris_statis', 'type' => 'qris', 'name' => 'QRIS Statis',
            'code' => 'QRIS-LAZISNU-JBG', 'badge' => 'QRIS', 'qr_image' => null,
        ],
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
        $zakatConfig = $this->zakatConfig($settings);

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
            'zakat_config' => $zakatConfig,
            'banners' => Banner::query()->where('is_active', true)->orderBy('sort_order')->get(),
            'statistics' => ImpactStatistic::query()->where('is_active', true)->orderBy('sort_order')->get(),
            'zis_services' => ZisService::query()->where('is_active', true)->orderBy('sort_order')->get(),
            'categories' => $categories,
            'campaigns' => $campaigns,
            'prayers' => $prayers,
            'news' => $news,
            'news_categories' => NewsCategory::query()->orderBy('name')->get(['id', 'name', 'slug']),
            'payment_methods' => $this->resolvePaymentMethods($settings),
            'confirmation_contact' => [
                'whatsapp_number' => $settings['whatsapp_number'] ?? '',
                'whatsapp_display' => $settings['whatsapp_display'] ?? ($settings['whatsapp_number'] ?? ''),
                'email' => $settings['contact_email'] ?? '',
            ],
            'web_push' => ['public_key' => config('services.webpush.public_key')],
            'galleries' => Gallery::query()->where('is_active', true)->latest('id')->limit(24)->get(),
            'organization_profiles' => OrganizationProfile::query()->get()->keyBy('section_key'),
            'organization_members' => OrganizationMember::query()->where('is_active', true)->orderBy('sort_order')->get(),
            'faqs' => Faq::query()->where('is_active', true)->orderBy('sort_order')->orderBy('id')->get(),
            'contact_responses' => $this->queryPublicContactResponses(),
        ], 'Data portal publik berhasil dimuat.');
    }

    public function contactResponses(): JsonResponse
    {
        return $this->success(
            $this->queryPublicContactResponses(),
            'Daftar tanggapan resmi admin berhasil dimuat.'
        );
    }

    private function queryPublicContactResponses()
    {
        return ContactMessage::query()
            ->whereNotNull('admin_reply')
            ->where('admin_reply', '!=', '')
            ->where('is_public', true)
            ->orderByDesc('replied_at')
            ->orderByDesc('id')
            ->limit(24)
            ->get(['id', 'name', 'subject', 'message', 'admin_reply', 'created_at', 'replied_at']);
    }

    public function faqs(): JsonResponse
    {
        $faqs = Faq::query()
            ->where('is_active', true)
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get();

        return $this->success($faqs, 'Daftar FAQ berhasil dimuat.');
    }

    public function settings(): JsonResponse
    {
        $settings = WebsiteSetting::getPublicMap();
        return $this->success([
            'settings' => $settings,
            'zakat_config' => $this->zakatConfig($settings),
            'confirmation_contact' => [
                'whatsapp_number' => $settings['whatsapp_number'] ?? '',
                'whatsapp_display' => $settings['whatsapp_display'] ?? ($settings['whatsapp_number'] ?? ''),
                'email' => $settings['contact_email'] ?? '',
            ],
            'payment_methods' => $this->resolvePaymentMethods($settings),
            'web_push' => ['public_key' => config('services.webpush.public_key')],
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
            'campaign_slug' => ['nullable', 'string', 'exists:campaigns,slug'],
            'zis_type' => ['nullable', 'string', 'in:zakat_fitrah,zakat_maal,sedekah,fidyah'],
            'zis_service_name' => ['nullable', 'string', 'max:120'],
            'amount' => ['required', 'integer', 'min:10000'],
            'payment_method' => ['required', 'string', 'max:40'],
            'donor_salutation' => ['nullable', 'string', 'in:Bapak,Ibu,Saudara,Saudari'],
            'donor_name' => ['nullable', 'string', 'max:150'],
            'is_anonymous' => ['sometimes', 'boolean'],
            'donor_whatsapp' => ['nullable', 'string', 'max:30'],
            'donor_email' => ['nullable', 'email', 'max:150'],
            'prayer' => ['nullable', 'string', 'max:1000'],
        ]);

        $defaultSlug = ($validated['zis_type'] ?? null) === 'sedekah'
            ? 'santunan-yatim-rutin'
            : 'zakat-fitrah-jombang';
        $targetSlug = $validated['campaign_slug'] ?? $defaultSlug;

        $campaign = Campaign::query()->where('slug', $targetSlug)->first()
            ?? Campaign::query()->where('status', 'active')->firstOrFail();

        $paymentMethods = $this->resolvePaymentMethods();
        $method = collect($paymentMethods)->firstWhere('id', $validated['payment_method']);
        if (! $method) {
            return $this->error('Metode pembayaran yang dipilih sedang tidak tersedia.', 422);
        }
        if (($method['is_configured'] ?? true) === false) {
            return $this->error('Metode pembayaran ini belum dilengkapi oleh administrator.', 422);
        }

        $authUser = $request->user('sanctum');
        if ($authUser && $authUser->user_type !== 'donor') {
            return $this->error('Hanya akun donatur yang dapat membuat donasi dari sesi login.', 403);
        }

        $isAnon = (bool) ($validated['is_anonymous'] ?? false);
        $rawName = trim((string) ($validated['donor_name'] ?? ''));
        $finalName = $isAnon
            ? 'Hamba Allah'
            : ($authUser?->name ?? ($rawName !== '' ? $rawName : 'Hamba Allah'));
        $salutation = $isAnon ? null : ($validated['donor_salutation'] ?? null);
        $donorPhone = $authUser?->phone ?? ($validated['donor_whatsapp'] ?? null);
        $donorEmail = $authUser
            ? (str_ends_with($authUser->email, '@donatur.lazisnujombang.local') ? null : $authUser->email)
            : ($validated['donor_email'] ?? null);

        $accessKey = Str::random(64);
        $invoiceNumber = 'BSZ-JBG-'.random_int(100000, 999999);
        while (Donation::query()->where('invoice_number', $invoiceNumber)->exists()) {
            $invoiceNumber = 'BSZ-JBG-'.random_int(100000, 999999);
        }

        if ($authUser && ! $authUser->npwz) {
            $authUser->forceFill([
                'npwz' => User::generateNpwz($authUser->id),
                'npwz_registered_at' => now(),
            ])->save();
        }

        $baseAmount = (int) $validated['amount'];
        $requiresUniqueCode = $this->requiresUniquePaymentCode($method);

        [$donation, $uniqueCode, $totalAmount] = DB::transaction(function () use (
            $invoiceNumber,
            $campaign,
            $authUser,
            $accessKey,
            $validated,
            $salutation,
            $finalName,
            $isAnon,
            $donorPhone,
            $donorEmail,
            $baseAmount,
            $requiresUniqueCode,
            $method
        ) {
            $uniqueCode = $requiresUniqueCode
                ? $this->generateUniqueTransferCode($baseAmount)
                : 0;
            $totalAmount = $baseAmount + $uniqueCode;

            $donation = Donation::query()->create([
                'invoice_number' => $invoiceNumber,
                'campaign_id' => $campaign->id,
                'user_id' => $authUser?->id,
                'access_key_hash' => hash('sha256', $accessKey),
                'zis_type' => $validated['zis_type'] ?? null,
                'zis_service_name' => $validated['zis_service_name'] ?? null,
                'donor_salutation' => $salutation,
                'donor_name' => $finalName,
                'is_anonymous' => $isAnon,
                'donor_whatsapp' => $donorPhone,
                'donor_email' => $donorEmail,
                'amount' => $totalAmount,
                'base_amount' => $baseAmount,
                'unique_code' => $uniqueCode,
                'payment_method' => $method['id'],
                'payment_method_name' => $method['name'],
                'prayer' => $validated['prayer'] ?? null,
                'aamiin_count' => ! empty($validated['prayer']) ? 1 : 0,
                'status' => 'pending',
            ]);

            if ($requiresUniqueCode) {
                DB::table('donation_transfer_code_reservations')
                    ->where('total_amount', $totalAmount)
                    ->whereNull('donation_id')
                    ->update([
                        'donation_id' => $donation->id,
                        'updated_at' => now(),
                    ]);
            }

            return [$donation, $uniqueCode, $totalAmount];
        }, 3);

        if ($authUser) {
            $donation->setRelation('user', $authUser);
        }

        ActivityLogger::record(
            action: 'public_donation',
            module: 'donations',
            description: "Donasi masuk {$invoiceNumber} sebesar Rp ".number_format($donation->amount, 0, ',', '.')." (infak operasional Rp {$uniqueCode}) untuk ".($donation->zis_service_name ?: $campaign->title).".",
            subject: $donation,
            properties: [
                'invoice_number' => $invoiceNumber,
                'amount' => $donation->amount,
                'base_amount' => $baseAmount,
                'unique_code' => $uniqueCode,
                'campaign_slug' => $campaign->slug,
                'zis_type' => $donation->zis_type,
            ],
            request: $request,
        );

        app(DonorNotificationService::class)->sendDonationCreated($donation);

        return $this->success($this->transformPublicDonation($donation, $campaign, $method, $accessKey), 'Alhamdulillah, donasi Anda telah diterima.', 201);
    }

    public function showDonation(Request $request, string $invoiceNumber): JsonResponse
    {
        $donation = Donation::query()->with(['campaign', 'user:id,npwz'])->where('invoice_number', $invoiceNumber)->first();
        if (! $donation) {
            return $this->error('Transaksi donasi tidak ditemukan.', 404);
        }

        $paymentMethods = $this->resolvePaymentMethods();
        $method = collect($paymentMethods)->firstWhere('id', $donation->payment_method)
            ?? $paymentMethods[0];

        $donor = $request->user('sanctum');
        if ($donation->user_id !== null && (
            ! $donor
            || $donor->user_type !== 'donor'
            || $donation->user_id !== $donor->id
        )) {
            return $this->error('Anda tidak memiliki akses untuk melihat transaksi ini.', 403);
        }

        if ($donor && $donor->user_type !== 'donor') {
            return $this->error('Akses hanya tersedia untuk akun donatur.', 403);
        }

        if ($donor && $donation->user_id === null && $donation->donor_email === $donor->email) {
            $donation->user_id = $donor->id;
            $donation->save();
        } elseif ($donation->user_id === null && ! $this->hasValidGuestAccessKey($request, $donation)) {
            return $this->error('Kunci akses transaksi tidak valid. Buka kembali tautan BSZ yang Anda terima.', 403);
        }

        return $this->success($this->transformPublicDonation($donation, $donation->campaign, $method));
    }

    public function confirmPayment(Request $request, string $invoiceNumber): JsonResponse
    {
        $donation = Donation::query()->with(['campaign', 'user:id,npwz'])->where('invoice_number', $invoiceNumber)->first();
        if (! $donation) {
            return $this->error('Transaksi donasi tidak ditemukan.', 404);
        }

        $authUser = $request->user('sanctum');
        if ($donation->user_id !== null && (
            ! $authUser
            || $authUser->user_type !== 'donor'
            || $donation->user_id !== $authUser->id
        )) {
            return $this->error('Anda tidak memiliki akses untuk mengirim bukti transaksi ini.', 403);
        }

        if ($authUser && $authUser->user_type !== 'donor') {
            return $this->error('Akses hanya tersedia untuk akun donatur.', 403);
        }

        if ($authUser && $donation->user_id === null && $donation->donor_email === $authUser->email) {
            $donation->user_id = $authUser->id;
            $donation->save();
        } elseif ($donation->user_id === null && ! $this->hasValidGuestAccessKey($request, $donation)) {
            return $this->error('Kunci akses transaksi tidak valid. Buka kembali tautan BSZ yang Anda terima.', 403);
        }

        $validated = $request->validate([
            'proof_file' => ['nullable', 'file', 'mimes:jpg,jpeg,png,webp,pdf', 'max:5120'],
            'proof_note' => ['nullable', 'string', 'max:255'],
        ]);

        if (! $request->hasFile('proof_file') && empty(trim((string) ($validated['proof_note'] ?? '')))) {
            return $this->error('Mohon unggah bukti transfer atau isi catatan konfirmasi pembayaran.', 422);
        }

        if ($request->hasFile('proof_file')) {
            $path = $request->file('proof_file')->store('payment-proofs', 'public');
            $donation->payment_proof_url = Storage::disk('public')->url($path);
        }

        if (! empty(trim((string) ($validated['proof_note'] ?? '')))) {
            $donation->payment_proof_note = trim((string) $validated['proof_note']);
        }

        $donation->payment_confirmed_at = now();
        $donation->save();

        ActivityLogger::record(
            action: 'confirm_payment',
            module: 'donations',
            description: "Konfirmasi pembayaran {$invoiceNumber} diterima.",
            subject: $donation,
            properties: [
                'invoice_number' => $invoiceNumber,
                'payment_proof_url' => $donation->payment_proof_url,
            ],
            request: $request,
        );

        $paymentMethods = $this->resolvePaymentMethods();
        $method = collect($paymentMethods)->firstWhere('id', $donation->payment_method)
            ?? $paymentMethods[0];

        return $this->success(
            $this->transformPublicDonation($donation, $donation->campaign, $method),
            'Konfirmasi pembayaran berhasil dikirim.'
        );
    }

    private function resolvePaymentMethods(?array $settings = null): array
    {
        $map = $settings ?? WebsiteSetting::getPublicMap();
        $raw = $map['payment_methods_json'] ?? null;
        $decoded = is_string($raw) && $raw !== '' ? json_decode($raw, true) : null;
        $methods = is_array($decoded) && count($decoded) > 0 ? $decoded : self::PAYMENT_METHODS;

        return array_values(array_filter(array_map(function ($method) {
            if (! is_array($method) || empty($method['id']) || empty($method['name'])) {
                return null;
            }

            $type = strtolower((string) ($method['type'] ?? ''));
            $method['type'] = $type;

            if ($type === 'bank_transfer') {
                $accounts = array_values(array_filter((array) ($method['accounts'] ?? []), fn ($account) =>
                    is_array($account)
                    && trim((string) ($account['bank'] ?? '')) !== ''
                    && trim((string) ($account['code'] ?? '')) !== ''
                    && trim((string) ($account['holder'] ?? '')) !== ''
                ));
                $method['accounts'] = $accounts;
                $method['code'] = (string) ($accounts[0]['code'] ?? '');
                $method['is_configured'] = count($accounts) > 0;
            } elseif ($type === 'qris') {
                $method['is_configured'] = ! empty($method['qr_image']);
            } else {
                $method['is_configured'] = ! empty($method['code']);
            }

            return $method;
        }, $methods)));
    }

    private function zakatConfig(array $settings): array
    {
        $goldPrice = (int) ($settings['zakat_gold_price_per_gram'] ?? 2458000);
        $maalNisab = $goldPrice * 85;
        $incomeYearly = (int) ($settings['zakat_income_nisab_yearly'] ?? 91681728);
        $incomeMonthly = (int) ($settings['zakat_income_nisab_monthly'] ?? 7640144);
        $fidyahOptions = json_decode((string) ($settings['zakat_fidyah_options_json'] ?? '[15000,20000,25000]'), true);
        if (! is_array($fidyahOptions) || count($fidyahOptions) === 0) {
            $fidyahOptions = [15000, 20000, 25000];
        }
        $fidyahOptions = array_values(array_unique(array_filter(array_map('intval', $fidyahOptions), fn ($value) => $value > 0)));

        return [
            'gold_price_per_gram' => $goldPrice,
            'gold_reference' => $settings['zakat_gold_reference'] ?? 'Harga dasar emas Antam 24 karat per gram; perbarui sesuai harga acuan yang dipakai lembaga.',
            'nisab_yearly' => $maalNisab,
            'nisab_monthly' => $incomeMonthly,
            'nisab_maal_yearly' => $maalNisab,
            'nisab_income_yearly' => $incomeYearly,
            'nisab_income_monthly' => $incomeMonthly,
            'zakat_rate_percent' => 2.5,
            'fitrah_per_person' => (int) ($settings['zakat_fitrah_per_person'] ?? 45000),
            'fidyah_per_day' => (int) ($settings['zakat_fidyah_per_day'] ?? 20000),
            'fidyah_options' => $fidyahOptions,
            'fidyah_note' => $settings['zakat_fidyah_note'] ?? 'Pilihan nominal fidyah LAZISNU PCNU Jombang: Rp15.000, Rp20.000, atau Rp25.000 per hari.',
        ];
    }

    private function hasValidGuestAccessKey(Request $request, Donation $donation): bool
    {
        $providedKey = (string) $request->header('X-Donation-Access', '');

        return $providedKey !== ''
            && $donation->access_key_hash !== null
            && hash_equals($donation->access_key_hash, hash('sha256', $providedKey));
    }

    private function requiresUniquePaymentCode(array $method): bool
    {
        $methodId = strtolower(trim((string) ($method['id'] ?? '')));
        $methodName = strtolower(trim((string) ($method['name'] ?? '')));
        $methodBadge = strtolower(trim((string) ($method['badge'] ?? '')));
        $hasQrisImage = ! empty($method['qr_image']);

        foreach (['manual', 'offline', 'tunai', 'cash'] as $excluded) {
            if (str_contains($methodId, $excluded)
                || str_contains($methodName, $excluded)
                || str_contains($methodBadge, $excluded)) {
                return false;
            }
        }

        $methodType = strtolower(trim((string) ($method['type'] ?? '')));
        $isQris = $methodType === 'qris'
            || in_array($methodId, ['qris', 'qris_statis'], true)
            || $hasQrisImage
            || str_contains($methodName, 'qris');

        $isBankTransfer = $methodType === 'bank_transfer'
            || in_array($methodId, ['rekening_lazisnu', 'rekening_program'], true)
            || str_contains($methodName, 'bank')
            || str_contains($methodName, 'transfer')
            || str_contains($methodBadge, 'transfer');

        return in_array($methodId, self::UNIQUE_CODE_PAYMENT_METHODS, true)
            || $isQris
            || $isBankTransfer;
    }

    private function generateUniqueTransferCode(int $baseAmount): int
    {
        DB::table('donation_transfer_code_reservations')
            ->where('expires_at', '<=', now())
            ->delete();

        $startCode = random_int(101, 999);
        for ($offset = 0; $offset < 899; $offset++) {
            $candidate = 101 + (($startCode - 101 + $offset) % 899);
            $totalAmount = $baseAmount + $candidate;
            $now = now();

            $inserted = DB::table('donation_transfer_code_reservations')->insertOrIgnore([
                'total_amount' => $totalAmount,
                'donation_id' => null,
                'expires_at' => $now->copy()->addHours(48),
                'created_at' => $now,
                'updated_at' => $now,
            ]);

            if ($inserted > 0) {
                return $candidate;
            }
        }

        throw ValidationException::withMessages([
            'amount' => 'Slot nominal infak operasional untuk angka ini sedang penuh. Silakan coba nominal lain atau ulangi beberapa saat lagi.',
        ]);
    }

    private function transformPublicDonation(
        Donation $donation,
        ?Campaign $campaign,
        array $method,
        ?string $accessKey = null
    ): array {
        return [
            'id' => $donation->id,
            'trx_id' => $donation->invoice_number,
            'access_key' => $accessKey,
            'date' => $donation->created_at?->translatedFormat('d M Y'),
            'campaign_slug' => $campaign?->slug ?? 'zakat-fitrah-jombang',
            'campaign_title' => $donation->zis_service_name ?: ($campaign?->title ?? 'Program Kebaikan LAZISNU'),
            'zis_type' => $donation->zis_type,
            'zis_service_name' => $donation->zis_service_name,
            'donor_salutation' => $donation->donor_salutation,
            'amount' => $donation->amount,
            'base_amount' => $donation->base_amount ?? $donation->amount,
            'unique_code' => (int) ($donation->unique_code ?? 0),
            'donor_name' => $donation->donor_name,
            'donor_npwz' => $donation->user?->npwz,
            'is_anonymous' => $donation->is_anonymous,
            'donor_email' => $donation->donor_email,
            'method_id' => $donation->payment_method,
            'method_name' => $donation->payment_method_name,
            'method_code' => $method['code'] ?? '',
            'method_accounts' => $method['accounts'] ?? [],
            'method_qr_image' => $method['qr_image'] ?? null,
            'whatsapp' => $donation->donor_whatsapp ?? '-',
            'prayer' => $donation->prayer,
            'status' => $donation->status,
            'payment_proof_url' => $donation->payment_proof_url,
            'payment_proof_note' => $donation->payment_proof_note,
            'payment_confirmed_at' => $donation->payment_confirmed_at?->toISOString(),
            'cancel_reason' => $donation->cancel_reason,
            'cancelled_at' => $donation->cancelled_at?->toISOString(),
        ];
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

    public function registerDonor(Request $request): JsonResponse
    {
        $createAccount = $request->boolean('create_account', true);

        if ($request->filled('email')) {
            $request->merge([
                'email' => Str::lower(trim((string) $request->input('email'))),
            ]);
        }

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:150'],
            'phone' => ['required', 'string', 'max:30'],
            'address' => ['nullable', 'string', 'max:500'],
            'monthly_donation_amount' => ['nullable', 'integer', 'min:0'],
            'create_account' => ['sometimes', 'boolean'],
            'email' => $createAccount
                ? ['required', 'email', 'max:150', 'unique:users,email']
                : ['nullable', 'email', 'max:150'],
            'password' => $createAccount
                ? ['required', 'string', 'min:6']
                : ['nullable', 'string'],
        ], [
            'name.required' => 'Nama lengkap wajib diisi.',
            'phone.required' => 'Nomor HP / WhatsApp wajib diisi.',
            'email.required' => 'Alamat email wajib diisi.',
            'email.email' => 'Format alamat email tidak valid.',
            'email.unique' => 'Alamat email ini sudah terdaftar. Silakan masuk menggunakan akun Anda atau gunakan alamat email lain.',
            'password.required' => 'Kata sandi wajib diisi.',
            'password.min' => 'Kata sandi minimal terdiri dari 6 karakter.',
        ]);

        $email = $validated['email'] ?? ('donatur-'.preg_replace('/\D+/', '', $validated['phone']).'-'.Str::lower(Str::random(5)).'@donatur.lazisnujombang.local');

        $donor = User::query()->create([
            'name' => $validated['name'],
            'email' => $email,
            'phone' => $validated['phone'],
            'address' => $validated['address'] ?? null,
            'monthly_donation_amount' => $validated['monthly_donation_amount'] ?? null,
            'user_type' => 'donor',
            'is_active' => true,
            'password' => Hash::make($validated['password'] ?? Str::random(24)),
        ]);

        $donor->forceFill([
            'npwz' => User::generateNpwz($donor->id),
            'npwz_registered_at' => now(),
        ])->save();

        $token = $createAccount ? $donor->createToken('donor-web')->plainTextToken : null;

        if ($createAccount) {
            app(DonorNotificationService::class)->sendRegistration($donor);
        }

        return $this->success([
            'token' => $token,
            'donor' => [
                'id' => $donor->id,
                'name' => $donor->name,
                'email' => $createAccount ? $donor->email : null,
                'phone' => $donor->phone,
                'avatar_url' => $donor->avatarUrl(),
                'npwz' => $donor->npwz,
                'npwz_registered_at' => $donor->npwz_registered_at?->toISOString(),
                'address' => $donor->address,
                'monthly_donation_amount' => $donor->monthly_donation_amount,
                'avatar_url' => $donor->avatarUrl(),
            ],
        ], $createAccount ? 'Pendaftaran akun donatur berhasil.' : 'Data donatur berhasil didaftarkan.', 201);
    }

    public function loginDonor(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'identifier' => ['required', 'string', 'max:150'],
            'password' => ['required', 'string'],
        ]);

        $identifier = trim($validated['identifier']);
        $user = User::query()->where('email', $identifier)->first();

        if (! $user) {
            $phoneMatches = User::query()->where('phone', $identifier)->limit(2)->get();
            if ($phoneMatches->count() > 1) {
                return $this->error('Nomor WhatsApp digunakan oleh lebih dari satu akun. Silakan masuk menggunakan email.', 422);
            }
            $user = $phoneMatches->first();
        }

        if (! $user || ! Hash::check($validated['password'], $user->password)) {
            return $this->error('Email/nomor WhatsApp atau kata sandi tidak valid.', 401);
        }

        if ($user->user_type !== 'donor') {
            return $this->error('Akun ini bukan akun donatur. Silakan gunakan halaman login administrator.', 403);
        }

        if (! $user->is_active) {
            return $this->error('Akun Anda sedang dinonaktifkan.', 403);
        }

        $token = $user->createToken('donor-web')->plainTextToken;
        $updates = ['last_login_at' => now()];
        if (! $user->npwz) {
            $updates['npwz'] = User::generateNpwz($user->id);
            $updates['npwz_registered_at'] = now();
        }
        $user->forceFill($updates)->save();

        return $this->success([
            'token' => $token,
            'user_type' => $user->user_type,
            'donor' => $this->transformDonor($user),
        ], 'Berhasil masuk.');
    }

    public function donorMe(Request $request): JsonResponse
    {
        $donor = $request->user();
        if ($donor->user_type !== 'donor') {
            return $this->error('Akses khusus akun donatur.', 403);
        }

        if (! $donor->npwz) {
            $donor->forceFill([
                'npwz' => User::generateNpwz($donor->id),
                'npwz_registered_at' => now(),
            ])->save();
        }

        $donorDonationsQuery = Donation::query()
            ->where(function ($q) use ($donor) {
                $q->where('user_id', $donor->id);

                if ($donor->email && ! str_ends_with($donor->email, '@donatur.lazisnujombang.local')) {
                    $q->orWhere(function ($legacy) use ($donor) {
                        $legacy->whereNull('user_id')->where('donor_email', $donor->email);
                    });
                }
            });

        $donorStats = [
            'total_transactions' => (clone $donorDonationsQuery)->count(),
            'verified_transactions' => (clone $donorDonationsQuery)->where('status', 'verified')->count(),
            'total_verified_amount' => (int) (clone $donorDonationsQuery)->where('status', 'verified')->sum('amount'),
        ];

        $donations = (clone $donorDonationsQuery)
            ->with('campaign:id,slug,title')
            ->latest('created_at')
            ->limit(50)
            ->get();

        $paymentMethods = $this->resolvePaymentMethods();

        Donation::query()
            ->whereNull('user_id')
            ->whereIn('id', $donations->pluck('id'))
            ->update(['user_id' => $donor->id]);

        $formattedDonations = $donations->map(function (Donation $d) use ($paymentMethods, $donor) {
            $d->setRelation('user', $donor);
            $method = collect($paymentMethods)->firstWhere('id', $d->payment_method) ?? $paymentMethods[0];
            return $this->transformPublicDonation($d, $d->campaign, $method);
        })->values();

        return $this->success([
            'donor' => $this->transformDonor($donor),
            'stats' => $donorStats,
            'donations' => $formattedDonations,
        ], 'Profil donatur berhasil dimuat.');
    }

    public function issueDonorNpwz(Request $request): JsonResponse
    {
        $donor = $request->user();
        if ($donor->user_type !== 'donor') {
            return $this->error('Akses khusus akun donatur.', 403);
        }

        if (! $donor->npwz) {
            $donor->forceFill([
                'npwz' => User::generateNpwz($donor->id),
                'npwz_registered_at' => now(),
            ])->save();

            ActivityLogger::record(
                action: 'issue_npwz',
                module: 'donors',
                description: "Menerbitkan NPWZ {$donor->npwz} untuk muzakki {$donor->name}.",
                user: $donor,
                subject: $donor,
                request: $request,
            );
        }

        return $this->success([
            'npwz' => $donor->npwz,
            'npwz_registered_at' => $donor->npwz_registered_at?->toISOString(),
            'donor' => $this->transformDonor($donor),
        ], 'Nomor Pokok Wajib Zakat (NPWZ) Anda telah aktif.');
    }

    public function verifyNpwz(string $npwz): JsonResponse
    {
        $normalized = strtoupper(trim($npwz));
        $donor = User::query()
            ->where('user_type', 'donor')
            ->where('npwz', $normalized)
            ->first();

        if (! $donor) {
            return $this->error('Nomor NPWZ tidak ditemukan pada basis data NU Care-LAZISNU Kabupaten Jombang.', 404);
        }

        $verifiedQuery = Donation::query()
            ->where('status', 'verified')
            ->where(function ($query) use ($donor) {
                $query->where('user_id', $donor->id);

                if ($donor->email && ! str_ends_with($donor->email, '@donatur.lazisnujombang.local')) {
                    $query->orWhere(function ($legacy) use ($donor) {
                        $legacy->whereNull('user_id')
                            ->where('donor_email', $donor->email);
                    });
                }
            });

        return $this->success([
            'valid' => true,
            'npwz' => $donor->npwz,
            'masked_name' => $this->maskDonorName($donor->name),
            'is_active' => (bool) $donor->is_active,
            'registered_at' => ($donor->npwz_registered_at ?? $donor->created_at)?->translatedFormat('d F Y'),
            'registered_year' => ($donor->npwz_registered_at ?? $donor->created_at)?->format('Y'),
            'verified_transactions' => (clone $verifiedQuery)->count(),
            'institution' => 'NU Care-LAZISNU PCNU Kabupaten Jombang',
        ], 'NPWZ terdaftar dan sah.');
    }

    private function maskDonorName(string $name): string
    {
        $words = preg_split('/\s+/', trim($name)) ?: [];
        $masked = array_map(function (string $word): string {
            $len = mb_strlen($word);
            if ($len <= 2) {
                return mb_substr($word, 0, 1).'*';
            }
            return mb_substr($word, 0, 2).str_repeat('*', min(5, $len - 2));
        }, $words);

        return implode(' ', $masked);
    }

    public function updateDonorProfile(Request $request): JsonResponse
    {
        $donor = $request->user();
        if ($donor->user_type !== 'donor') {
            return $this->error('Akses khusus akun donatur.', 403);
        }

        if ($request->filled('email')) {
            $request->merge([
                'email' => Str::lower(trim((string) $request->input('email'))),
            ]);
        }

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:150'],
            'email' => ['required', 'email', 'max:150', Rule::unique('users', 'email')->ignore($donor->id)],
            'phone' => ['required', 'string', 'max:30'],
            'address' => ['nullable', 'string', 'max:500'],
            'monthly_donation_amount' => ['nullable', 'integer', 'min:0'],
            'avatar' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
            'remove_avatar' => ['nullable', 'boolean'],
        ], [
            'name.required' => 'Nama lengkap wajib diisi.',
            'email.required' => 'Alamat email wajib diisi.',
            'email.email' => 'Format alamat email tidak valid.',
            'email.unique' => 'Alamat email sudah digunakan oleh akun lain.',
            'phone.required' => 'Nomor HP / WhatsApp wajib diisi.',
            'avatar.image' => 'File foto profil harus berupa gambar.',
            'avatar.mimes' => 'Format foto profil harus JPG, JPEG, PNG, atau WEBP.',
            'avatar.max' => 'Ukuran foto profil maksimal 2 MB.',
        ]);

        $updateData = [
            'name' => $validated['name'],
            'email' => $validated['email'],
            'phone' => $validated['phone'],
            'address' => $validated['address'] ?? null,
            'monthly_donation_amount' => $validated['monthly_donation_amount'] ?? null,
        ];

        if ($request->hasFile('avatar')) {
            $this->deleteStoredDonorAvatar($donor);
            $updateData['avatar'] = $request->file('avatar')->store('donor-avatars', 'public');
        } elseif ($request->boolean('remove_avatar')) {
            $this->deleteStoredDonorAvatar($donor);
            $updateData['avatar'] = null;
        }

        $donor->update($updateData);

        ActivityLogger::record(
            action: 'donor_update_profile',
            module: 'donors',
            description: "Donatur {$donor->name} memperbarui profil akun.",
            user: $donor,
            subject: $donor,
            request: $request,
        );

        return $this->success([
            'donor' => $this->transformDonor($donor->fresh()),
        ], 'Profil donatur berhasil diperbarui.');
    }

    public function uploadDonorAvatar(Request $request): JsonResponse
    {
        $donor = $request->user();
        if ($donor->user_type !== 'donor') {
            return $this->error('Akses khusus akun donatur.', 403);
        }

        $request->validate([
            'avatar' => ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
        ], [
            'avatar.required' => 'Silakan pilih file foto profil terlebih dahulu.',
            'avatar.image' => 'File yang diunggah harus berupa gambar.',
            'avatar.mimes' => 'Format foto profil harus JPG, JPEG, PNG, atau WEBP.',
            'avatar.max' => 'Ukuran foto profil maksimal 2 MB.',
        ]);

        $this->deleteStoredDonorAvatar($donor);
        $path = $request->file('avatar')->store('donor-avatars', 'public');
        $donor->update(['avatar' => $path]);

        ActivityLogger::record(
            action: 'donor_upload_avatar',
            module: 'donors',
            description: "Donatur {$donor->name} memperbarui foto profil.",
            user: $donor,
            subject: $donor,
            request: $request,
        );

        return $this->success([
            'donor' => $this->transformDonor($donor->fresh()),
        ], 'Foto profil berhasil diperbarui.');
    }

    public function deleteDonorAvatar(Request $request): JsonResponse
    {
        $donor = $request->user();
        if ($donor->user_type !== 'donor') {
            return $this->error('Akses khusus akun donatur.', 403);
        }

        $this->deleteStoredDonorAvatar($donor);
        $donor->update(['avatar' => null]);

        ActivityLogger::record(
            action: 'donor_delete_avatar',
            module: 'donors',
            description: "Donatur {$donor->name} menghapus foto profil.",
            user: $donor,
            subject: $donor,
            request: $request,
        );

        return $this->success([
            'donor' => $this->transformDonor($donor->fresh()),
        ], 'Foto profil berhasil dihapus.');
    }

    private function deleteStoredDonorAvatar(User $donor): void
    {
        if (! $donor->avatar) {
            return;
        }
        $normalized = ltrim(preg_replace('#^/storage/#', '', $donor->avatar) ?? '', '/');
        if ($normalized !== '' && ! str_starts_with($normalized, 'http://') && ! str_starts_with($normalized, 'https://')) {
            Storage::disk('public')->delete($normalized);
        }
    }

    public function updateDonorPassword(Request $request): JsonResponse
    {
        $donor = $request->user();
        if ($donor->user_type !== 'donor') {
            return $this->error('Akses khusus akun donatur.', 403);
        }

        $validated = $request->validate([
            'current_password' => ['required', 'string'],
            'password' => ['required', 'string', 'min:6', 'confirmed'],
        ], [
            'current_password.required' => 'Kata sandi saat ini wajib diisi.',
            'password.required' => 'Kata sandi baru wajib diisi.',
            'password.min' => 'Kata sandi baru minimal terdiri dari 6 karakter.',
            'password.confirmed' => 'Konfirmasi kata sandi baru tidak cocok.',
        ]);

        if (! Hash::check($validated['current_password'], $donor->password)) {
            return $this->error('Kata sandi saat ini tidak sesuai.', 422, [
                'current_password' => ['Kata sandi saat ini tidak sesuai.'],
            ]);
        }

        $donor->update(['password' => $validated['password']]);

        return $this->success(null, 'Kata sandi berhasil diperbarui.');
    }

    public function logoutDonor(Request $request): JsonResponse
    {
        $request->user()?->currentAccessToken()?->delete();

        return $this->success(null, 'Berhasil keluar dari akun donatur.');
    }

    public function cancelDonation(Request $request, string $invoiceNumber): JsonResponse
    {
        $donor = $request->user('sanctum');
        if (! $donor || $donor->user_type !== 'donor') {
            return $this->error('Silakan masuk menggunakan akun donatur untuk membatalkan transaksi.', 401);
        }

        $donation = Donation::query()->where('invoice_number', $invoiceNumber)->first();
        if (! $donation) {
            return $this->error('Transaksi donasi tidak ditemukan.', 404);
        }

        if ($donation->user_id !== $donor->id) {
            if ($donation->user_id !== null || $donation->donor_email !== $donor->email) {
                return $this->error('Anda tidak memiliki akses untuk membatalkan transaksi ini.', 403);
            }

            $donation->user_id = $donor->id;
        }

        if ($donation->status !== 'pending') {
            return $this->error('Hanya transaksi yang masih menunggu pembayaran yang dapat dibatalkan.', 422);
        }

        $validated = $request->validate([
            'reason' => ['nullable', 'string', 'max:255'],
        ]);

        $donation->status = 'cancelled';
        $donation->cancel_reason = $validated['reason'] ?? null;
        $donation->cancelled_at = now();
        $donation->save();

        if ((int) $donation->unique_code > 0) {
            DB::table('donation_transfer_code_reservations')
                ->where('total_amount', $donation->amount)
                ->update(['expires_at' => now(), 'updated_at' => now()]);
        }

        ActivityLogger::record(
            action: 'cancel_donation',
            module: 'donations',
            description: "Donatur {$donor->name} membatalkan transaksi {$invoiceNumber}.",
            user: $donor,
            subject: $donation,
            request: $request,
        );

        return $this->success([
            'trx_id' => $donation->invoice_number,
            'status' => $donation->status,
            'cancel_reason' => $donation->cancel_reason,
            'cancelled_at' => $donation->cancelled_at?->toISOString(),
        ], 'Transaksi donasi berhasil dibatalkan.');
    }

    private function transformDonor(User $donor): array
    {
        return [
            'id' => $donor->id,
            'name' => $donor->name,
            'email' => $donor->email,
            'phone' => $donor->phone,
            'avatar_url' => $donor->avatarUrl(),
            'npwz' => $donor->npwz,
            'npwz_registered_at' => $donor->npwz_registered_at?->toISOString(),
            'address' => $donor->address,
            'monthly_donation_amount' => $donor->monthly_donation_amount,
            'created_at' => $donor->created_at?->toISOString(),
        ];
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
            'show_overlay_text' => (bool) ($c->show_overlay_text ?? true),
            'story' => $c->story ?? '',
            'updates' => $c->updates->map(fn ($u) => [
                'date' => $u->published_at?->translatedFormat('d M Y'),
                'title' => $u->title,
                'content' => $u->content,
            ])->values(),
        ];
    }
}
