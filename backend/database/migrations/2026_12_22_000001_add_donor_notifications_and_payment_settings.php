<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasColumn('donations', 'reminder_sent_at')) {
            Schema::table('donations', function (Blueprint $table) {
                $table->timestamp('reminder_sent_at')->nullable()->index();
            });
        }

        Schema::create('push_subscriptions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->text('endpoint');
            $table->char('endpoint_hash', 64)->unique();
            $table->text('public_key');
            $table->text('auth_token');
            $table->string('content_encoding', 40)->default('aes128gcm');
            $table->timestamps();
            $table->index('user_id');
        });

        $defaults = [
            'zakat_gold_price_per_gram' => ['2187000', 'Harga Buyback Emas Antam 24 Karat per Gram (Rp)'],
            'zakat_income_nisab_yearly' => ['91681728', 'Nisab Zakat Penghasilan Tahunan 2026 (Rp)'],
            'zakat_income_nisab_monthly' => ['7640144', 'Nisab Zakat Penghasilan Bulanan 2026 (Rp)'],
            'zakat_fitrah_per_person' => ['45000', 'Zakat Fitrah per Jiwa (Rp)'],
            'zakat_fidyah_per_day' => ['20000', 'Nominal Fidyah Pilihan Default per Hari (Rp)'],
            'zakat_fidyah_options_json' => ['[15000,20000,25000]', 'Pilihan Nominal Fidyah Jombang (JSON)'],
            'zakat_gold_reference' => ['Harga buyback emas Antam 24 karat per gram, 21 Desember 2026; perbarui sesuai acuan saat zakat ditunaikan.', 'Sumber Acuan Harga Emas'],
            'zakat_fidyah_note' => ['Pilihan nominal fidyah LAZISNU PCNU Jombang: Rp15.000, Rp20.000, atau Rp25.000 per hari.', 'Keterangan Tarif Fidyah Jombang'],
        ];

        foreach ($defaults as $key => [$value, $label]) {
            if (! DB::table('website_settings')->where('key', $key)->exists()) {
                DB::table('website_settings')->insert([
                    'key' => $key,
                    'value' => $value,
                    'group' => 'zakat',
                    'type' => str_ends_with($key, '_json') ? 'textarea' : (str_contains($key, 'reference') || str_contains($key, 'note') ? 'text' : 'number'),
                    'label' => $label,
                    'description' => 'Konfigurasi dapat diperbarui administrator sesuai ketetapan resmi terbaru.',
                    'is_public' => true,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            }
        }

        $existing = DB::table('website_settings')->where('key', 'zakat_gold_price_per_gram')->value('value');
        if (in_array((string) $existing, ['1500000', '1078609', '2458000'], true)) {
            DB::table('website_settings')->where('key', 'zakat_gold_price_per_gram')->update(['value' => '2187000', 'updated_at' => now()]);
        }

        $existingFidyah = DB::table('website_settings')->where('key', 'zakat_fidyah_per_day')->value('value');
        if ((string) $existingFidyah === '35000') {
            DB::table('website_settings')->where('key', 'zakat_fidyah_per_day')->update(['value' => '20000', 'updated_at' => now()]);
        }

        $existingPayments = DB::table('website_settings')->where('key', 'payment_methods_json')->value('value');
        if ($existingPayments) {
            $decoded = json_decode((string) $existingPayments, true);
            $looksLikeOldSeed = is_array($decoded) && collect($decoded)->contains(fn ($item) =>
                is_array($item) && in_array((string) ($item['code'] ?? ''), ['002301001234301', '1420012345678', '1130123456'], true)
            );
            if ($looksLikeOldSeed) {
                $methods = [
                    [
                        'id' => 'rekening_lazisnu', 'type' => 'bank_transfer', 'name' => 'Rekening LAZISNU',
                        'badge' => 'Transfer Bank', 'accounts' => [
                            ['id' => 'lazisnu-bsi', 'bank' => 'BSI', 'code' => '7019992211', 'holder' => 'LAZISNU PCNU Jombang'],
                            ['id' => 'lazisnu-bri', 'bank' => 'BRI', 'code' => '3651-01-000005-56-7', 'holder' => 'LAZISNU PCNU Jombang'],
                        ],
                    ],
                    [
                        'id' => 'rekening_program', 'type' => 'bank_transfer', 'name' => 'Rekening Program',
                        'badge' => 'Transfer Program', 'accounts' => [
                            ['id' => 'program-1', 'bank' => '', 'code' => '', 'holder' => ''],
                        ],
                    ],
                    [
                        'id' => 'qris_statis', 'type' => 'qris', 'name' => 'QRIS Statis',
                        'code' => '', 'badge' => 'QRIS', 'qr_image' => null,
                    ],
                ];
                DB::table('website_settings')->where('key', 'payment_methods_json')->update([
                    'value' => json_encode($methods, JSON_UNESCAPED_UNICODE),
                    'updated_at' => now(),
                ]);
            }
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('push_subscriptions');

        if (Schema::hasColumn('donations', 'reminder_sent_at')) {
            Schema::table('donations', function (Blueprint $table) {
                $table->dropIndex(['reminder_sent_at']);
                $table->dropColumn('reminder_sent_at');
            });
        }

        DB::table('website_settings')->whereIn('key', [
            'zakat_income_nisab_yearly',
            'zakat_income_nisab_monthly',
            'zakat_fidyah_options_json',
            'zakat_gold_reference',
            'zakat_fidyah_note',
        ])->delete();
    }
};
