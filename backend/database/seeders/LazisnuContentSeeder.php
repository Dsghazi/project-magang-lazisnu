<?php

namespace Database\Seeders;

use App\Models\ActivityLog;
use App\Models\Banner;
use App\Models\Campaign;
use App\Models\CampaignUpdate;
use App\Models\ContactMessage;
use App\Models\Donation;
use App\Models\Faq;
use App\Models\Gallery;
use App\Models\ImpactStatistic;
use App\Models\News;
use App\Models\NewsCategory;
use App\Models\OrganizationProfile;
use App\Models\User;
use App\Models\WebsiteSetting;
use App\Models\ZisService;
use Carbon\Carbon;
use Illuminate\Database\Seeder;

class LazisnuContentSeeder extends Seeder
{
    public function run(): void
    {
        $superAdmin = User::query()->where('email', 'superadmin@lazisnujombang.org')->first();

        $settings = [
            ['key' => 'site_name', 'value' => 'NU Care-LAZISNU Jombang', 'group' => 'general', 'type' => 'text', 'label' => 'Nama Website / Lembaga', 'description' => 'Ditampilkan pada header, footer, dan bukti setor zakat', 'is_public' => true],
            ['key' => 'site_subtitle', 'value' => 'Kabupaten Jombang', 'group' => 'general', 'type' => 'text', 'label' => 'Subjudul Lembaga', 'description' => 'Subjudul singkat di bawah nama lembaga', 'is_public' => true],
            ['key' => 'site_tagline', 'value' => 'Platform Zakat, Infak, Sedekah & Donasi Digital Resmi PCNU Kabupaten Jombang', 'group' => 'general', 'type' => 'textarea', 'label' => 'Tagline Utama', 'description' => 'Deskripsi singkat platform di halaman publik & SEO', 'is_public' => true],
            ['key' => 'legal_badge', 'value' => 'Terverifikasi Baznas & Kemenag RI', 'group' => 'general', 'type' => 'text', 'label' => 'Label Legalitas', 'description' => 'Badge kepercayaan pada kartu statistik & detail kampanye', 'is_public' => true],

            ['key' => 'primary_color', 'value' => '#006837', 'group' => 'appearance', 'type' => 'color', 'label' => 'Warna Utama Website (--nu-green)', 'description' => 'Warna brand utama header, tombol primary, ikon & progress bar', 'is_public' => true],
            ['key' => 'theme_green_dark', 'value' => '#0a4d2e', 'group' => 'appearance', 'type' => 'color', 'label' => 'Warna Gelap Sidebar & Hover (--nu-green-dark)', 'description' => 'Latar sidebar admin, efek hover primary & banner', 'is_public' => true],
            ['key' => 'theme_green_deep', 'value' => '#083d24', 'group' => 'appearance', 'type' => 'color', 'label' => 'Warna Kontras Gelap (--nu-green-deep)', 'description' => 'Warna teks kontras tinggi & aksen gelap', 'is_public' => true],
            ['key' => 'theme_green_light', 'value' => '#15803d', 'group' => 'appearance', 'type' => 'color', 'label' => 'Warna Aksen Hijau (--nu-green-light)', 'description' => 'Warna aksen progress bar & sorotan halus', 'is_public' => true],
            ['key' => 'theme_green_soft', 'value' => '#edf7f1', 'group' => 'appearance', 'type' => 'color', 'label' => 'Warna Latar Lembut Kartu (--nu-green-soft)', 'description' => 'Nuansa latar belakang lembut kartu layanan ZIS', 'is_public' => true],
            ['key' => 'theme_cta_amber', 'value' => '#c96a0a', 'group' => 'appearance', 'type' => 'color', 'label' => 'Warna Tombol Donasi CTA (--cta-amber)', 'description' => 'Warna tombol ajakan donasi & zakat prioritas', 'is_public' => true],
            ['key' => 'theme_cta_amber_hover', 'value' => '#a65506', 'group' => 'appearance', 'type' => 'color', 'label' => 'Warna Hover Tombol CTA (--cta-amber-hover)', 'description' => 'Warna saat tombol CTA disentuh & teks sorotan nominal', 'is_public' => true],
            ['key' => 'theme_bg_surface', 'value' => '#f6f7f5', 'group' => 'appearance', 'type' => 'color', 'label' => 'Warna Latar Halaman (--bg-surface)', 'description' => 'Warna dasar latar belakang portal & dashboard', 'is_public' => true],
            ['key' => 'theme_bg_backdrop', 'value' => '#eaece8', 'group' => 'appearance', 'type' => 'color', 'label' => 'Warna Latar Luar Desktop (--bg-backdrop)', 'description' => 'Warna latar luar shell mobile-web saat dibuka di layar lebar', 'is_public' => true],
            ['key' => 'theme_font_heading', 'value' => 'Noto Sans', 'group' => 'appearance', 'type' => 'text', 'label' => 'Jenis Huruf Judul', 'description' => 'Font untuk judul halaman, nama lembaga & kepala kartu', 'is_public' => true],
            ['key' => 'theme_font_body', 'value' => 'Noto Sans', 'group' => 'appearance', 'type' => 'text', 'label' => 'Jenis Huruf Isi', 'description' => 'Font untuk paragraf, form input & label keterangan', 'is_public' => true],
            ['key' => 'theme_radius_scale', 'value' => 'default', 'group' => 'appearance', 'type' => 'text', 'label' => 'Gaya Sudut Kartu & Tombol', 'description' => 'Pilihan lengkungan sudut antarmuka: compact, default, atau rounded', 'is_public' => true],

            ['key' => 'office_address', 'value' => 'Gedung PC. NU CARE (eks Kantor PCNU Jombang), Jl. Gatot Subroto, Jelakombo, Kec. Jombang, Kab. Jombang, Jawa Timur 61481', 'group' => 'contact', 'type' => 'textarea', 'label' => 'Alamat Kantor Resmi', 'description' => 'Alamat fisik kantor sekretariat LAZISNU Jombang', 'is_public' => true],
            ['key' => 'whatsapp_number', 'value' => '628986045000', 'group' => 'contact', 'type' => 'text', 'label' => 'Nomor WhatsApp Konfirmasi (Format 62)', 'description' => 'Nomor WhatsApp yang dikirim melalui API dan digunakan untuk konfirmasi donasi', 'is_public' => true],
            ['key' => 'whatsapp_display', 'value' => '+62 898-6045-000', 'group' => 'contact', 'type' => 'text', 'label' => 'Format Tampilan Nomor WA', 'description' => 'Nomor layanan yang ditampilkan di halaman publik', 'is_public' => true],
            ['key' => 'contact_email', 'value' => 'layanan@lazisnujombang.org', 'group' => 'contact', 'type' => 'email', 'label' => 'Email Resmi', 'description' => 'Alamat email resmi lembaga', 'is_public' => true],
            ['key' => 'service_hours', 'value' => 'Senin – Sabtu, 08.00 – 16.00 WIB', 'group' => 'contact', 'type' => 'text', 'label' => 'Jam Layanan Kantor', 'description' => 'Jam operasional layanan jemput zakat & sekretariat', 'is_public' => true],

            ['key' => 'zakat_gold_price_per_gram', 'value' => '2187000', 'group' => 'zakat', 'type' => 'number', 'label' => 'Harga Buyback Emas Antam 24 Karat per Gram (Rp)', 'description' => 'Harga buyback Antam 24 karat 21 Desember 2026 sebagai acuan awal nisab maal; perbarui sesuai acuan saat zakat ditunaikan.', 'is_public' => true],
            ['key' => 'zakat_income_nisab_yearly', 'value' => '91681728', 'group' => 'zakat', 'type' => 'number', 'label' => 'Nisab Zakat Penghasilan Tahunan 2026 (Rp)', 'description' => 'SK Ketua BAZNAS No. 15 Tahun 2026.', 'is_public' => true],
            ['key' => 'zakat_income_nisab_monthly', 'value' => '7640144', 'group' => 'zakat', 'type' => 'number', 'label' => 'Nisab Zakat Penghasilan Bulanan 2026 (Rp)', 'description' => '1/12 dari nisab penghasilan tahunan 2026.', 'is_public' => true],
            ['key' => 'zakat_gold_reference', 'value' => 'Harga buyback emas Antam 24 karat per gram, 21 Desember 2026; perbarui sesuai acuan saat zakat ditunaikan.', 'group' => 'zakat', 'type' => 'text', 'label' => 'Sumber Acuan Harga Emas', 'description' => 'Catatan sumber/ketetapan resmi untuk harga acuan.', 'is_public' => true],
            ['key' => 'zakat_fitrah_per_person', 'value' => '45000', 'group' => 'zakat', 'type' => 'number', 'label' => 'Besaran Zakat Fitrah / Jiwa (Rp)', 'description' => 'Tarif uang zakat fitrah LAZISNU Jombang setara 2,5 kg beras premium', 'is_public' => true],
            ['key' => 'zakat_fidyah_per_day', 'value' => '20000', 'group' => 'zakat', 'type' => 'number', 'label' => 'Nominal Fidyah Default / Hari (Rp)', 'description' => 'Nilai tengah dari pilihan tarif fidyah yang dipublikasikan LAZISNU Jombang.', 'is_public' => true],
            ['key' => 'zakat_fidyah_options_json', 'value' => '[15000,20000,25000]', 'group' => 'zakat', 'type' => 'textarea', 'label' => 'Pilihan Nominal Fidyah Jombang (JSON)', 'description' => 'Pilihan Rp15.000, Rp20.000, atau Rp25.000 per hari.', 'is_public' => true],
            ['key' => 'zakat_fidyah_note', 'value' => 'Pilihan nominal fidyah LAZISNU PCNU Jombang: Rp15.000, Rp20.000, atau Rp25.000 per hari.', 'group' => 'zakat', 'type' => 'text', 'label' => 'Keterangan Tarif Fidyah Jombang', 'description' => 'Keterangan yang ditampilkan pada kalkulator.', 'is_public' => true],
            ['key' => 'min_donation_amount', 'value' => '10000', 'group' => 'zakat', 'type' => 'number', 'label' => 'Nominal Minimal Donasi (Rp)', 'description' => 'Batas minimum transaksi donasi daring', 'is_public' => true],
            ['key' => 'zis_niat_fitrah', 'value' => 'Nawaitu an ukhrija zakatal fithri ‘an nafsi wa ‘an jami’i ma yalzamuni nafaqatuhum syar’an fardhan lillahi ta’ala.', 'group' => 'zakat', 'type' => 'textarea', 'label' => 'Bacaan Niat Zakat Fitrah (Latin)', 'description' => 'Ditampilkan pada layanan Zakat Fitrah', 'is_public' => true],
            ['key' => 'zis_niat_maal', 'value' => 'Nawaitu an ukhrija zakata mali fardhan lillahi ta’ala.', 'group' => 'zakat', 'type' => 'textarea', 'label' => 'Bacaan Niat Zakat Maal (Latin)', 'description' => 'Ditampilkan pada layanan Zakat Maal', 'is_public' => true],
            ['key' => 'zis_niat_sedekah', 'value' => 'Bismillahirrahmanirrahim, saya niat bersedekah lillahi ta’ala untuk kemaslahatan umat melalui NU Care-LAZISNU Kabupaten Jombang.', 'group' => 'zakat', 'type' => 'textarea', 'label' => 'Ajakan & Niat Sedekah', 'description' => 'Ditampilkan pada layanan Sedekah', 'is_public' => true],
            ['key' => 'zis_niat_fidyah', 'value' => 'Nawaitu an ukhrija hadzihil fidyah ‘an ifthari shaumi ramadhana fardhan lillahi ta’ala.', 'group' => 'zakat', 'type' => 'textarea', 'label' => 'Bacaan Niat Fidyah (Latin)', 'description' => 'Ditampilkan pada layanan Fidyah', 'is_public' => true],
            [
                'key' => 'payment_methods_json',
                'value' => json_encode([
                    [
                        'id' => 'rekening_lazisnu',
                        'type' => 'bank_transfer',
                        'name' => 'Rekening LAZISNU',
                        'badge' => 'Transfer Bank',
                        'accounts' => [
                            ['id' => 'lazisnu-bsi', 'bank' => 'BSI', 'code' => '7019992211', 'holder' => 'LAZISNU PCNU Jombang'],
                            ['id' => 'lazisnu-bri', 'bank' => 'BRI', 'code' => '3651-01-000005-56-7', 'holder' => 'LAZISNU PCNU Jombang'],
                        ],
                    ],
                    [
                        'id' => 'rekening_program',
                        'type' => 'bank_transfer',
                        'name' => 'Rekening Program',
                        'badge' => 'Transfer Program',
                        'accounts' => [
                            ['id' => 'program-1', 'bank' => '', 'code' => '', 'holder' => ''],
                        ],
                    ],
                    [
                        'id' => 'qris_statis',
                        'type' => 'qris',
                        'name' => 'QRIS Statis',
                        'code' => '',
                        'badge' => 'QRIS',
                        'qr_image' => null,
                    ],
                ], JSON_UNESCAPED_UNICODE),
                'group' => 'payment',
                'type' => 'textarea',
                'label' => 'Tiga Metode Pembayaran Resmi',
                'description' => 'Rekening LAZISNU, Rekening Program, dan QRIS Statis. QRIS hanya ditampilkan setelah foto resmi diunggah.',
                'is_public' => true,
            ],

            ['key' => 'social_instagram', 'value' => 'https://instagram.com/lazisnujombang', 'group' => 'social', 'type' => 'url', 'label' => 'Instagram Resmi', 'description' => 'Tautan akun Instagram NU Care-LAZISNU Jombang', 'is_public' => true],
            ['key' => 'social_facebook', 'value' => 'https://facebook.com/lazisnujombang', 'group' => 'social', 'type' => 'url', 'label' => 'Facebook Resmi', 'description' => 'Tautan halaman Facebook resmi', 'is_public' => true],
            ['key' => 'social_youtube', 'value' => 'https://youtube.com/@lazisnujombang', 'group' => 'social', 'type' => 'url', 'label' => 'YouTube Channel', 'description' => 'Tautan kanal YouTube dokumentasi penyaluran', 'is_public' => true],
            ['key' => 'website_domain', 'value' => 'https://lazisnujombang.org', 'group' => 'social', 'type' => 'url', 'label' => 'Domain Website', 'description' => 'URL publik utama untuk tautan berbagi WhatsApp', 'is_public' => true],

            ['key' => 'seo_meta_title', 'value' => 'NU Care-LAZISNU Jombang - Zakat, Infak & Sedekah', 'group' => 'seo', 'type' => 'text', 'label' => 'Meta Title Default', 'description' => 'Judul halaman untuk mesin pencari', 'is_public' => true],
            ['key' => 'seo_meta_description', 'value' => 'Salurkan Zakat Fitrah, Zakat Maal, Infak, Sedekah, dan Fidyah Anda secara amanah dan transparan bersama NU Care-LAZISNU PCNU Kabupaten Jombang.', 'group' => 'seo', 'type' => 'textarea', 'label' => 'Meta Description Default', 'description' => 'Deskripsi SEO halaman utama', 'is_public' => true],
        ];

        foreach ($settings as $item) {
            $setting = WebsiteSetting::query()->firstOrNew(['key' => $item['key']]);
            $attributes = $item;

            // Seeding must not overwrite values already maintained by administrators.
            if ($setting->exists) {
                unset($attributes['value']);
            }

            $setting->fill($attributes)->save();
        }

        $banners = [
            [
                'tag' => 'Program Unggulan PCNU Jombang',
                'title' => 'Berbagi Bahagia Idul Yatama 1448 H',
                'subtitle' => 'Santunan bersama 10.000 anak yatim se-Kabupaten Jombang',
                'cta_text' => 'Santuni Sekarang',
                'action_type' => 'url',
                'campaign_slug' => 'idul-yatama-1448',
                'cta_link' => '/kampanye/idul-yatama-1448',
                'bg_gradient' => 'from-nu-green-dark to-nu-green',
                'show_text' => true,
                'sort_order' => 1,
            ],
            [
                'tag' => 'Zakat Mudah & Sah',
                'title' => 'Tunaikan Zakat Fitrah & Maal Digital',
                'subtitle' => 'Dilengkapi Bukti Setor Zakat (BSZ) resmi dan penyaluran transparan',
                'cta_text' => 'Hitung Zakat',
                'action_type' => 'url',
                'campaign_slug' => null,
                'cta_link' => '/kalkulator',
                'bg_gradient' => 'from-teal-900 to-teal-700',
                'show_text' => true,
                'sort_order' => 2,
            ],
            [
                'tag' => 'NU Peduli Kemanusiaan',
                'title' => 'Tanggap Darurat Banjir Kesamben',
                'subtitle' => 'Salurkan paket sembako dan logistik darurat untuk warga terdampak',
                'cta_text' => 'Bantu Sekarang',
                'action_type' => 'url',
                'campaign_slug' => 'banjir-kesamben',
                'cta_link' => '/kampanye/banjir-kesamben',
                'bg_gradient' => 'from-slate-900 to-nu-green-dark',
                'show_text' => true,
                'sort_order' => 3,
            ],
        ];

        foreach ($banners as $b) {
            Banner::query()->updateOrCreate(['title' => $b['title']], $b);
        }

        $zisServices = [
            [
                'name' => 'Zakat Fitrah',
                'slug' => 'zakat-fitrah',
                'type' => 'zakat_fitrah',
                'short_description' => 'Kewajiban zakat jiwa Ramadhan setara 2,7 kg beras premium',
                'description' => 'Layanan penunaian Zakat Fitrah daring untuk diri sendiri dan anggota keluarga. Disalurkan langsung sebelum Hari Raya Idul Fitri kepada fakir miskin di seluruh ranting NU Jombang.',
                'icon' => 'wheat',
                'color_scheme' => 'emerald',
                'default_amount' => 45000,
                'nisab_info' => 'Rp 45.000 / jiwa (ketetapan PCNU Kab. Jombang)',
                'sort_order' => 1,
            ],
            [
                'name' => 'Zakat Maal',
                'slug' => 'zakat-maal',
                'type' => 'zakat_maal',
                'short_description' => 'Zakat penghasilan, tabungan, emas, dan harta niaga (2,5%)',
                'description' => 'Tunaikan Zakat Maal dan Zakat Penghasilan sesuai ketentuan nisab 85 gram emas per tahun. Dana dikelola amanah untuk 8 asnaf di 21 kecamatan se-Kabupaten Jombang.',
                'icon' => 'wallet',
                'color_scheme' => 'teal',
                'default_amount' => 300000,
                'nisab_info' => 'Nisab zakat maal sebesar 85 gram emas; nilai rupiah mengikuti harga acuan yang diperbarui admin.',
                'sort_order' => 2,
            ],
            [
                'name' => 'Sedekah',
                'slug' => 'sedekah',
                'type' => 'sedekah',
                'short_description' => 'Sedekah harian, santunan yatim, dan program kemaslahatan umat',
                'description' => 'Salurkan sedekah terbaik Anda tanpa batas minimal besar untuk mendukung santunan anak yatim, dhuafa, pendidikan pesantren, dan kemanusiaan di Kabupaten Jombang.',
                'icon' => 'heart-handshake',
                'color_scheme' => 'amber',
                'default_amount' => 50000,
                'nisab_info' => 'Tanpa batas nisab, mulai Rp 10.000',
                'sort_order' => 3,
            ],
            [
                'name' => 'Fidyah',
                'slug' => 'fidyah',
                'type' => 'fidyah',
                'short_description' => 'Tebusan puasa bagi lansia, ibu hamil/menyusui, atau sakit menahun',
                'description' => 'Tunaikan fidyah sesuai jumlah hari puasa yang ditinggalkan. Dana diwujudkan menjadi paket makanan siap saji dan bahan pokok untuk kaum dhuafa di Kabupaten Jombang.',
                'icon' => 'utensils',
                'color_scheme' => 'sky',
                'default_amount' => 20000,
                'nisab_info' => 'Pilihan Rp 15.000, Rp 20.000, atau Rp 25.000 per hari puasa yang ditinggalkan',
                'sort_order' => 4,
            ],
        ];

        foreach ($zisServices as $service) {
            ZisService::query()->updateOrCreate(['slug' => $service['slug']], $service);
        }

        $stats = [
            ['label' => 'Jiwa Terbantu', 'value' => '25.101', 'unit' => 'Mustahik', 'icon' => 'users', 'sort_order' => 1],
            ['label' => 'Wilayah / Desa', 'value' => '321', 'unit' => 'Desa & Ranting', 'icon' => 'map-pin', 'sort_order' => 2],
            ['label' => 'Donatur & Amil', 'value' => '1.001+', 'unit' => 'Aktif', 'icon' => 'heart', 'sort_order' => 3],
        ];

        foreach ($stats as $stat) {
            ImpactStatistic::query()->updateOrCreate(['label' => $stat['label']], $stat);
        }

        $campaignsData = [
            [
                'slug' => 'idul-yatama-1448',
                'title' => 'Santunan 10.000 Yatim Idul Yatama 1448 H',
                'category' => 'Yatim & Dhuafa',
                'location' => '21 Kecamatan, Kab. Jombang',
                'collected_amount' => 64500000,
                'target_amount' => 100000000,
                'donors_count' => 842,
                'days_left' => 18,
                'is_urgent' => true,
                'is_featured' => true,
                'badge' => 'Program Resmi PCNU',
                'image_url' => 'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=800&q=80',
                'story' => 'Gerakan Berbagi Bahagia Idul Yatama 1448 H merupakan agenda tahunan NU Care-LAZISNU PCNU Kabupaten Jombang bersama jaringan UPZ MWC NU dan JPZIS Ranting untuk membahagiakan 10.000 anak yatim dan piatu melalui santunan uang tunai, perlengkapan sekolah, dan paket gizi.',
                'updates' => [
                    ['published_at' => '2026-11-28', 'title' => 'Pendataan 3.200 anak yatim di 12 MWC NU selesai diverifikasi'],
                    ['published_at' => '2026-11-15', 'title' => 'Penyaluran tahap awal paket perlengkapan sekolah di Kecamatan Diwek & Peterongan'],
                ],
            ],
            [
                'slug' => 'banjir-kesamben',
                'title' => 'Tanggap Darurat & Dapur Umum Banjir Kesamben Jombang',
                'category' => 'Bencana',
                'location' => 'Kec. Kesamben, Jombang',
                'collected_amount' => 38750000,
                'target_amount' => 50000000,
                'donors_count' => 519,
                'days_left' => 7,
                'is_urgent' => true,
                'is_featured' => true,
                'badge' => 'Mendesak',
                'image_url' => 'https://images.unsplash.com/photo-1547683905-f686c993aae5?auto=format&fit=crop&w=800&q=80',
                'story' => 'Luapan sungai di wilayah Kesamben merendam ratusan rumah warga dan area persawahan. Tim NU Peduli bersama Banser dan LPBI NU Jombang mendirikan posko logistik, dapur umum, serta menyalurkan obat-obatan dan selimut.',
                'updates' => [
                    ['published_at' => '2026-12-01', 'title' => 'Distribusi 450 nasi bungkus siap saji dan air bersih di Dusun Beluk'],
                ],
            ],
            [
                'slug' => 'zakat-fitrah-jombang',
                'title' => 'Tunaikan Zakat Fitrah & Zakat Maal Daring Kabupaten Jombang',
                'category' => 'Zakat',
                'location' => 'Kabupaten Jombang',
                'collected_amount' => 72400000,
                'target_amount' => 100000000,
                'donors_count' => 615,
                'days_left' => 45,
                'is_urgent' => false,
                'is_featured' => true,
                'badge' => 'Terverifikasi',
                'image_url' => 'https://images.unsplash.com/photo-1532629345422-7515f3d16bb6?auto=format&fit=crop&w=800&q=80',
                'story' => 'Tunaikan kewajiban Zakat Fitrah dan Zakat Maal Anda secara mudah dan sah. Dana zakat dikelola sesuai syariat 8 asnaf dan disalurkan langsung kepada fakir miskin serta mustahik di pelosok desa Kabupaten Jombang.',
                'updates' => [
                    ['published_at' => '2026-11-20', 'title' => 'Penyaluran beras zakat kepada 400 keluarga lansia dhuafa'],
                ],
            ],
            [
                'slug' => 'santunan-yatim-rutin',
                'title' => 'Santunan Rutin & Beasiswa Pendidikan Anak Yatim Jombang',
                'category' => 'Yatim & Dhuafa',
                'location' => 'Jelakombo, Jombang',
                'collected_amount' => 31200000,
                'target_amount' => 50000000,
                'donors_count' => 390,
                'days_left' => 30,
                'is_urgent' => false,
                'is_featured' => false,
                'badge' => 'Program Rutin',
                'image_url' => 'https://images.unsplash.com/photo-1509099836639-18ba1795216d?auto=format&fit=crop&w=800&q=80',
                'story' => 'Program infak dan sedekah rutin untuk menjamin keberlanjutan biaya pendidikan serta kebutuhan harian anak-anak yatim binaan NU Care-LAZISNU Kabupaten Jombang.',
                'updates' => [
                    ['published_at' => '2026-11-10', 'title' => 'Pencairan beasiswa pendidikan bulanan untuk 150 pelajar yatim'],
                ],
            ],
            [
                'slug' => 'modal-umkm-mustahik',
                'title' => 'Pemberdayaan Rombong & Modal Usaha UMKM Keluarga Dhuafa',
                'category' => 'UMKM',
                'location' => 'Plandaan & Ngoro, Jombang',
                'collected_amount' => 24800000,
                'target_amount' => 45000000,
                'donors_count' => 274,
                'days_left' => 25,
                'is_urgent' => false,
                'is_featured' => false,
                'badge' => 'Ekonomi Umat',
                'image_url' => 'https://images.unsplash.com/photo-1556740738-b6a63e27c4df?auto=format&fit=crop&w=800&q=80',
                'story' => 'Mengubah mustahik menjadi muzakki melalui bantuan modal usaha bergulir tanpa bunga, gerobak jualan, dan pendampingan manajemen usaha mikro bagi keluarga prasejahtera di Jombang.',
                'updates' => [
                    ['published_at' => '2026-11-18', 'title' => 'Penyerahan 10 unit gerobak usaha dan modal awal di Kecamatan Ngoro'],
                ],
            ],
        ];

        $campaignMap = [];
        foreach ($campaignsData as $cData) {
            $updates = $cData['updates'];
            unset($cData['updates']);
            $cData['created_by'] = $superAdmin?->id;

            $campaign = Campaign::query()->updateOrCreate(['slug' => $cData['slug']], $cData);
            $campaignMap[$campaign->slug] = $campaign;

            foreach ($updates as $u) {
                CampaignUpdate::query()->updateOrCreate(
                    ['campaign_id' => $campaign->id, 'title' => $u['title']],
                    ['published_at' => $u['published_at']]
                );
            }
        }

        $sampleDonations = [
            [
                'invoice_number' => 'BSZ-JBG-901241',
                'campaign' => 'idul-yatama-1448',
                'donor_name' => 'H. Ahmad Fauzi',
                'is_anonymous' => false,
                'donor_whatsapp' => '081234561111',
                'amount' => 500000,
                'payment_method' => 'qris',
                'payment_method_name' => 'QRIS Instan (Semua E-Wallet & M-Banking)',
                'prayer' => 'Semoga Allah SWT melapangkan rezeki keluarga kami, menyehatkan orang tua kami, dan membahagiakan adik-adik yatim di Jombang. Aamiin.',
                'aamiin_count' => 48,
                'status' => 'verified',
                'created_at' => Carbon::now()->subMinutes(5),
            ],
            [
                'invoice_number' => 'BSZ-JBG-901240',
                'campaign' => 'banjir-kesamben',
                'donor_name' => 'Hamba Allah',
                'is_anonymous' => true,
                'donor_whatsapp' => '081234562222',
                'amount' => 250000,
                'payment_method' => 'bsi',
                'payment_method_name' => 'BSI Virtual Account (Bank Syariah Indonesia)',
                'prayer' => 'Ya Allah angkatlah musibah banjir di Kesamben Jombang, lindungi warga dan relawan NU Peduli yang bertugas di lapangan.',
                'aamiin_count' => 73,
                'status' => 'verified',
                'created_at' => Carbon::now()->subMinutes(18),
            ],
            [
                'invoice_number' => 'BSZ-JBG-901239',
                'campaign' => 'zakat-fitrah-jombang',
                'donor_name' => 'Siti Nurjanah',
                'is_anonymous' => false,
                'donor_whatsapp' => '081234563333',
                'amount' => 1250000,
                'payment_method' => 'bri',
                'payment_method_name' => 'BRI Virtual Account',
                'prayer' => 'Semoga zakat ini menjadi pembersih harta dan membawa keberkahan bagi seluruh mustahik di Kabupaten Jombang.',
                'aamiin_count' => 31,
                'status' => 'verified',
                'created_at' => Carbon::now()->subHour(),
            ],
            [
                'invoice_number' => 'BSZ-JBG-901238',
                'campaign' => 'santunan-yatim-rutin',
                'donor_name' => "M. Syafi'i (Peterongan)",
                'is_anonymous' => false,
                'donor_whatsapp' => '085612349999',
                'amount' => 350000,
                'payment_method' => 'mandiri',
                'payment_method_name' => 'Mandiri Virtual Account',
                'prayer' => null,
                'aamiin_count' => 0,
                'status' => 'pending',
                'created_at' => Carbon::now()->subHours(3),
            ],
            [
                'invoice_number' => 'BSZ-JBG-901180',
                'campaign' => 'modal-umkm-mustahik',
                'donor_name' => 'Dr. H. Abdurrahman',
                'is_anonymous' => false,
                'donor_whatsapp' => '081355551234',
                'amount' => 4500000,
                'payment_method' => 'bsi',
                'payment_method_name' => 'BSI Virtual Account (Bank Syariah Indonesia)',
                'prayer' => null,
                'aamiin_count' => 0,
                'status' => 'verified',
                'created_at' => Carbon::now()->subMonth(),
            ],
            [
                'invoice_number' => 'BSZ-JBG-901120',
                'campaign' => 'idul-yatama-1448',
                'donor_name' => 'Keluarga Besar MWC NU Diwek',
                'is_anonymous' => false,
                'donor_whatsapp' => '081233339876',
                'amount' => 6200000,
                'payment_method' => 'bri',
                'payment_method_name' => 'BRI Virtual Account',
                'prayer' => null,
                'aamiin_count' => 0,
                'status' => 'verified',
                'created_at' => Carbon::now()->subMonths(2),
            ],
            [
                'invoice_number' => 'BSZ-JBG-901055',
                'campaign' => 'zakat-fitrah-jombang',
                'donor_name' => 'H. Mukhtar Efendi',
                'is_anonymous' => false,
                'donor_whatsapp' => '081298765432',
                'amount' => 3800000,
                'payment_method' => 'qris',
                'payment_method_name' => 'QRIS Instan (Semua E-Wallet & M-Banking)',
                'prayer' => null,
                'aamiin_count' => 0,
                'status' => 'verified',
                'created_at' => Carbon::now()->subMonths(3),
            ],
            [
                'invoice_number' => 'BSZ-JBG-901012',
                'campaign' => 'santunan-yatim-rutin',
                'donor_name' => 'Hj. Khadijah',
                'is_anonymous' => false,
                'donor_whatsapp' => '081331112222',
                'amount' => 2750000,
                'payment_method' => 'bsi',
                'payment_method_name' => 'BSI Virtual Account (Bank Syariah Indonesia)',
                'prayer' => null,
                'aamiin_count' => 0,
                'status' => 'verified',
                'created_at' => Carbon::now()->subMonths(4),
            ],
            [
                'invoice_number' => 'BSZ-JBG-900988',
                'campaign' => 'modal-umkm-mustahik',
                'donor_name' => 'Komunitas Pengusaha NU Jombang',
                'is_anonymous' => false,
                'donor_whatsapp' => '081299887766',
                'amount' => 5100000,
                'payment_method' => 'mandiri',
                'payment_method_name' => 'Mandiri Virtual Account',
                'prayer' => null,
                'aamiin_count' => 0,
                'status' => 'verified',
                'created_at' => Carbon::now()->subMonths(5),
            ],
        ];

        foreach ($sampleDonations as $d) {
            $campSlug = $d['campaign'];
            unset($d['campaign']);
            $d['campaign_id'] = $campaignMap[$campSlug]->id;
            $d['verified_by'] = $d['status'] === 'verified' ? $superAdmin?->id : null;
            $d['verified_at'] = $d['status'] === 'verified' ? $d['created_at'] : null;

            Donation::query()->updateOrCreate(['invoice_number' => $d['invoice_number']], $d);
        }

        $catKelembagaan = NewsCategory::query()->updateOrCreate(['slug' => 'kelembagaan'], ['name' => 'Kelembagaan']);
        $catKapasitas = NewsCategory::query()->updateOrCreate(['slug' => 'peningkatan-kapasitas'], ['name' => 'Peningkatan Kapasitas']);
        $catKemanusiaan = NewsCategory::query()->updateOrCreate(['slug' => 'kemanusiaan'], ['name' => 'Kemanusiaan']);

        $newsList = [
            [
                'slug' => 'pendaftaran-perpanjangan-sk-upz-jpzis-2027',
                'news_category_id' => $catKelembagaan->id,
                'title' => 'LAZISNU PCNU Jombang Buka Pendaftaran & Perpanjangan SK UPZ dan JPZIS Tahun 2027',
                'summary' => 'Memperkuat tata kelola penghimpunan ZIS tingkat kecamatan (MWC) hingga ranting desa se-Kabupaten Jombang agar semakin tertib administrasi.',
                'content' => 'NU Care-LAZISNU PCNU Kabupaten Jombang secara resmi membuka layanan pendaftaran baru dan perpanjangan Surat Keputusan (SK) Unit Pengumpul Zakat (UPZ) tingkat MWC NU serta Jaringan Pengelola Zakat, Infak, dan Sedekah (JPZIS) tingkat Ranting NU se-Kabupaten Jombang untuk masa khidmat 2027. Langkah ini ditujukan untuk memperkuat transparansi, akuntabilitas, dan digitalisasi pelaporan ZIS.',
                'image_url' => 'https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&w=800&q=80',
                'published_at' => Carbon::parse('2026-11-29 09:00:00'),
            ],
            [
                'slug' => 'madrasah-amil-pojok-klitih-plandaan',
                'news_category_id' => $catKapasitas->id,
                'title' => 'Madrasah Amil di Pojok Klitih Plandaan Cetak Pengelola ZIS Profesional',
                'summary' => 'Pelatihan manajemen penghimpunan digital dan pelaporan transparansi publik bagi pengurus JPZIS wilayah utara Brantas.',
                'content' => 'Sebanyak puluhan pengurus JPZIS dari wilayah utara Sungai Brantas mengikuti kegiatan Madrasah Amil di Desa Pojok Klitih, Kecamatan Plandaan. Materi meliputi fiqih zakat kontemporer, manajemen penghimpunan berbasis digital, hingga penyusunan laporan audit publik yang terbuka.',
                'image_url' => 'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=800&q=80',
                'published_at' => Carbon::parse('2026-11-22 14:30:00'),
            ],
            [
                'slug' => 'penyaluran-bantuan-logistik-banjir-kesamben',
                'news_category_id' => $catKemanusiaan->id,
                'title' => 'NU Care-LAZISNU Jombang Salurkan Bantuan Logistik Banjir di Kesamben',
                'summary' => 'Ratusan paket sembako, air mineral, dan perlengkapan bayi diserahkan langsung ke posko pengungsian warga terdampak.',
                'content' => 'Tim relawan NU Peduli bersama LPBI NU dan Banser Jombang menyalurkan ratusan paket logistik darurat berupa beras, mie instan, air mineral, obat-obatan, dan perlengkapan bayi untuk warga terdampak banjir di Dusun Beluk dan sekitarnya, Kecamatan Kesamben.',
                'image_url' => 'https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?auto=format&fit=crop&w=800&q=80',
                'published_at' => Carbon::parse('2026-11-14 11:15:00'),
            ],
        ];

        foreach ($newsList as $n) {
            News::query()->updateOrCreate(['slug' => $n['slug']], [...$n, 'author_id' => $superAdmin?->id, 'status' => 'published']);
        }

        Gallery::query()->updateOrCreate(
            ['title' => 'Santunan Anak Yatim PCNU Jombang'],
            [
                'type' => 'photo',
                'media_url' => 'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=800&q=80',
                'caption' => 'Penyaluran santunan dan perlengkapan sekolah untuk adik-adik yatim binaan LAZISNU Jombang.',
                'category' => 'Yatim & Dhuafa',
            ]
        );
        Gallery::query()->updateOrCreate(
            ['title' => 'Aksi Dapur Umum NU Peduli Kesamben'],
            [
                'type' => 'photo',
                'media_url' => 'https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?auto=format&fit=crop&w=800&q=80',
                'caption' => 'Relawan NU Peduli menyiapkan ratusan paket makanan siap saji untuk warga terdampak banjir.',
                'category' => 'Kemanusiaan',
            ]
        );
        Gallery::query()->where('type', 'video')->delete();

        Gallery::query()->create([
            'title' => 'Profil NU Care-LAZISNU',
            'type' => 'video',
            'media_url' => 'https://www.youtube.com/watch?v=vNPWJ7D2JVY',
            'caption' => 'Profil resmi NU Care-LAZISNU dalam berkhidmat mengelola zakat, infak, dan sedekah untuk kemaslahatan umat.',
            'category' => 'Profil Lembaga',
            'is_active' => true,
        ]);
        Gallery::query()->create([
            'title' => 'NU Care-LAZISNU Jombang, Solusi Wujudkan Kesejahteraan Sosial',
            'type' => 'video',
            'media_url' => 'https://www.youtube.com/watch?v=P0Nh06weWhE',
            'caption' => 'Dokumentasi kiprah dan program NU Care-LAZISNU Kabupaten Jombang dalam mewujudkan kesejahteraan sosial.',
            'category' => 'Kelembagaan',
            'is_active' => true,
        ]);

        OrganizationProfile::query()->updateOrCreate(
            ['section_key' => 'tentang'],
            [
                'title' => 'Tentang NU Care-LAZISNU Kabupaten Jombang',
                'content' => 'Lembaga Amil Zakat, Infak, dan Shadaqah Nahdlatul Ulama (NU Care-LAZISNU) PCNU Kabupaten Jombang berkhidmat menghimpun dan menyalurkan dana ZIS secara amanah, transparan, dan profesional untuk kemaslahatan umat di 21 kecamatan se-Jombang.',
            ]
        );
        OrganizationProfile::query()->updateOrCreate(
            ['section_key' => 'visi'],
            [
                'title' => 'Visi Lembaga',
                'content' => 'Menjadi lembaga pengelola Zakat, Infak, dan Sedekah yang amanah, profesional, modern, dan terpercaya demi terwujudnya kemandirian serta kesejahteraan umat di Kabupaten Jombang.',
            ]
        );
        OrganizationProfile::query()->updateOrCreate(
            ['section_key' => 'misi'],
            [
                'title' => 'Misi Lembaga',
                'content' => "1. Menghimpun dana ZIS secara mudah dan transparan melalui jaringan UPZ MWC NU, JPZIS Ranting, dan layanan digital.\n2. Menyalurkan dana ZIS tepat sasaran pada bidang sosial, pendidikan, kesehatan, ekonomi UMKM, dan tanggap bencana.\n3. Meningkatkan kapasitas amil yang berintegritas dan akuntabel.",
            ]
        );

        $this->call(OrganizationMemberSeeder::class);

        Faq::query()->delete();

        $faqItems = [
            [
                'category' => 'Layanan Zakat, Infak, Sedekah & Fidyah (ZIS)',
                'question' => 'Layanan apa saja yang tersedia di NU Care-LAZISNU Jombang?',
                'answer' => 'Anda dapat menunaikan Zakat Fitrah, Zakat Maal (penghasilan, emas, perdagangan, dll.), Infak/Sedekah, serta Fidyah, termasuk berpartisipasi dalam berbagai program kampanye sosial dan kemanusiaan.',
                'cta_label' => null,
                'cta_url' => null,
                'sort_order' => 1,
                'is_active' => true,
            ],
            [
                'category' => 'Layanan Zakat, Infak, Sedekah & Fidyah (ZIS)',
                'question' => 'Bagaimana cara menghitung besaran zakat yang harus saya keluarkan?',
                'answer' => 'Anda dapat menggunakan fitur Kalkulator yang tersedia di menu navigasi bawah untuk menghitung kewajiban Zakat Maal atau Zakat Penghasilan secara otomatis sesuai nisab dan haul.',
                'cta_label' => 'Gunakan Kalkulator Zakat',
                'cta_url' => '/kalkulator',
                'sort_order' => 2,
                'is_active' => true,
            ],
            [
                'category' => 'Layanan Zakat, Infak, Sedekah & Fidyah (ZIS)',
                'question' => 'Apakah ada nominal minimal untuk berdonasi atau bersedekah?',
                'answer' => 'Tidak ada batasan minimal yang memberatkan untuk sedekah/donasi umum (mengikuti batas minimal metode pembayaran yang dipilih). Khusus untuk Zakat Fitrah dan Fidyah, nominal mengikuti ketetapan standar yang berlaku di Kabupaten Jombang.',
                'cta_label' => null,
                'cta_url' => null,
                'sort_order' => 3,
                'is_active' => true,
            ],

            [
                'category' => 'Proses Donasi & Akun Donatur',
                'question' => 'Apakah saya harus mendaftar akun untuk berdonasi?',
                'answer' => 'Anda tetap dapat berdonasi, namun sangat disarankan untuk membuat akun melalui menu Daftar Donatur atau masuk melalui Login Donatur agar seluruh riwayat transaksi dan dokumen zakat Anda tersimpan rapi.',
                'cta_label' => 'Daftar Akun Donatur',
                'cta_url' => '/daftar',
                'sort_order' => 4,
                'is_active' => true,
            ],
            [
                'category' => 'Proses Donasi & Akun Donatur',
                'question' => 'Bagaimana cara melihat riwayat donasi yang sudah saya lakukan?',
                'answer' => 'Masuk ke akun Anda, lalu buka menu Donasi Saya pada bilah navigasi bawah untuk memantau status pembayaran dan riwayat transaksi Anda.',
                'cta_label' => null,
                'cta_url' => null,
                'sort_order' => 5,
                'is_active' => true,
            ],
            [
                'category' => 'Proses Donasi & Akun Donatur',
                'question' => 'Bagaimana jika donasi sudah ditransfer tetapi status belum terverifikasi?',
                'answer' => 'Silakan hubungi layanan admin resmi kami melalui WhatsApp di +62 898-6045-000 dengan menyertakan bukti transfer agar tim kami dapat segera membantu pengecekan.',
                'cta_label' => 'Hubungi WhatsApp Admin',
                'cta_url' => 'https://wa.me/628986045000',
                'sort_order' => 6,
                'is_active' => true,
            ],

            [
                'category' => 'Bukti Setor Zakat (BSZ) & Legalitas',
                'question' => 'Apakah NU Care-LAZISNU Jombang merupakan lembaga resmi?',
                'answer' => 'Ya. NU Care-LAZISNU Kabupaten Jombang adalah lembaga amil zakat resmi yang telah terverifikasi oleh BAZNAS dan Kementerian Agama (Kemenag) RI.',
                'cta_label' => null,
                'cta_url' => null,
                'sort_order' => 7,
                'is_active' => true,
            ],
            [
                'category' => 'Bukti Setor Zakat (BSZ) & Legalitas',
                'question' => 'Apa itu Bukti Setor Zakat (BSZ) dan apa manfaatnya?',
                'answer' => 'BSZ adalah dokumen resmi yang diterbitkan bagi muzakki (pembayar zakat) sebagai bukti sah pembayaran zakat. Sesuai regulasi perpajakan di Indonesia, BSZ dari lembaga resmi dapat digunakan sebagai pengurang Penghasilan Kena Pajak (PKP) pada pelaporan SPT Tahunan.',
                'cta_label' => null,
                'cta_url' => null,
                'sort_order' => 8,
                'is_active' => true,
            ],
            [
                'category' => 'Bukti Setor Zakat (BSZ) & Legalitas',
                'question' => 'Bagaimana cara mendapatkan Bukti Setor Zakat (BSZ)?',
                'answer' => 'Setelah pembayaran zakat Anda terverifikasi, BSZ dapat diunduh langsung melalui halaman Donasi Saya atau diminta melalui admin WhatsApp resmi kami.',
                'cta_label' => null,
                'cta_url' => null,
                'sort_order' => 9,
                'is_active' => true,
            ],

            [
                'category' => 'Transparansi & Kantor Layanan',
                'question' => 'Bagaimana saya mengetahui penyaluran dana yang telah saya titipkan?',
                'answer' => 'Laporan penyaluran, dokumentasi kegiatan, dan perkembangan program dapat dipantau secara terbuka melalui menu Kabar dan Galeri di website ini.',
                'cta_label' => 'Lihat Kabar & Galeri',
                'cta_url' => '/kabar',
                'sort_order' => 10,
                'is_active' => true,
            ],
            [
                'category' => 'Transparansi & Kantor Layanan',
                'question' => 'Apakah saya bisa menyalurkan zakat atau berkonsultasi secara langsung ke kantor?',
                'answer' => 'Tentu. Anda dapat mengunjungi kantor kami di Gedung PC. NU CARE (eks Kantor PCNU Jombang), Jl. Gatot Subroto, Jelakombo, Kec. Jombang, Kab. Jombang, Jawa Timur 61481, atau menghubungi WhatsApp +62 898-6045-000.',
                'cta_label' => 'Buka Lokasi di Google Maps',
                'cta_url' => 'https://www.google.com/maps/search/?api=1&query=Gedung%20PC.%20NU%20CARE%20(eks%20Kantor%20PCNU%20Jombang)%2C%20Jl.%20Gatot%20Subroto%2C%20Jelakombo%2C%20Kec.%20Jombang%2C%20Kab.%20Jombang%2C%20Jawa%20Timur%2061481',
                'sort_order' => 11,
                'is_active' => true,
            ],
        ];

        foreach ($faqItems as $item) {
            Faq::query()->create($item);
        }

        ContactMessage::query()->updateOrCreate(
            ['subject' => 'Permintaan Jemput Zakat Maal'],
            [
                'name' => 'H. Abdul Ghofur',
                'email' => 'ghofur.jombang@example.com',
                'phone' => '081234567899',
                'message' => 'Assalamualaikum, mohon informasi jadwal layanan jemput zakat untuk wilayah Kecamatan Diwek.',
                'status' => 'unread',
            ]
        );

        if (ActivityLog::query()->count() === 0) {
            ActivityLog::query()->create([
                'user_id' => $superAdmin?->id,
                'action' => 'system_init',
                'module' => 'settings',
                'description' => 'Inisialisasi sistem utama, RBAC (4 role, 21 permission), dan data master LAZISNU Kabupaten Jombang.',
                'properties' => ['version' => '1.0.0', 'environment' => 'local'],
                'ip_address' => '127.0.0.1',
                'user_agent' => 'Laravel Seeder',
                'created_at' => Carbon::now()->subMinutes(30),
            ]);
        }
    }
}
