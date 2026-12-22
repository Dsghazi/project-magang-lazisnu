<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Api\V1\BaseApiController;
use App\Models\WebsiteSetting;
use App\Services\ActivityLogger;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SettingController extends BaseApiController
{
    public function index(): JsonResponse
    {
        $items = WebsiteSetting::query()
            ->orderBy('group')
            ->orderBy('id')
            ->get();

        $grouped = $items->groupBy('group')->map(fn ($groupItems, $group) => [
            'group' => $group,
            'label' => $this->groupLabel($group),
            'items' => $groupItems->values(),
        ])->values();

        return $this->success([
            'grouped' => $grouped,
            'flat' => $items->pluck('value', 'key'),
        ], 'Pengaturan website berhasil dimuat.');
    }

    private const COLOR_SETTING_KEYS = [
        'primary_color',
        'theme_green_dark',
        'theme_green_deep',
        'theme_green_light',
        'theme_green_soft',
        'theme_cta_amber',
        'theme_cta_amber_hover',
        'theme_bg_surface',
        'theme_bg_backdrop',
    ];

    private const DYNAMIC_SETTING_META = [
        'zis_niat_fitrah' => ['group' => 'zakat', 'type' => 'textarea', 'label' => 'Bacaan Niat Zakat Fitrah (Latin)', 'is_public' => true],
        'zis_niat_maal' => ['group' => 'zakat', 'type' => 'textarea', 'label' => 'Bacaan Niat Zakat Maal (Latin)', 'is_public' => true],
        'zis_niat_sedekah' => ['group' => 'zakat', 'type' => 'textarea', 'label' => 'Ajakan & Niat Sedekah', 'is_public' => true],
        'zis_niat_fidyah' => ['group' => 'zakat', 'type' => 'textarea', 'label' => 'Bacaan Niat Fidyah (Latin)', 'is_public' => true],
        'payment_methods_json' => ['group' => 'payment', 'type' => 'textarea', 'label' => 'Daftar Rekening & QRIS Resmi (JSON)', 'is_public' => true],
        'primary_color' => ['group' => 'appearance', 'type' => 'color', 'label' => 'Warna Utama Website (--nu-green)', 'is_public' => true],
        'theme_green_dark' => ['group' => 'appearance', 'type' => 'color', 'label' => 'Warna Gelap Sidebar & Hover (--nu-green-dark)', 'is_public' => true],
        'theme_green_deep' => ['group' => 'appearance', 'type' => 'color', 'label' => 'Warna Kontras Gelap (--nu-green-deep)', 'is_public' => true],
        'theme_green_light' => ['group' => 'appearance', 'type' => 'color', 'label' => 'Warna Aksen Progress (--nu-green-light)', 'is_public' => true],
        'theme_green_soft' => ['group' => 'appearance', 'type' => 'color', 'label' => 'Warna Latar Lembut Kartu (--nu-green-soft)', 'is_public' => true],
        'theme_cta_amber' => ['group' => 'appearance', 'type' => 'color', 'label' => 'Warna Tombol Donasi CTA (--cta-amber)', 'is_public' => true],
        'theme_cta_amber_hover' => ['group' => 'appearance', 'type' => 'color', 'label' => 'Warna Hover Tombol CTA (--cta-amber-hover)', 'is_public' => true],
        'theme_bg_surface' => ['group' => 'appearance', 'type' => 'color', 'label' => 'Warna Latar Halaman (--bg-surface)', 'is_public' => true],
        'theme_bg_backdrop' => ['group' => 'appearance', 'type' => 'color', 'label' => 'Warna Latar Luar Desktop (--bg-backdrop)', 'is_public' => true],
        'theme_font_heading' => ['group' => 'appearance', 'type' => 'text', 'label' => 'Jenis Huruf Judul', 'is_public' => true],
        'theme_font_body' => ['group' => 'appearance', 'type' => 'text', 'label' => 'Jenis Huruf Isi', 'is_public' => true],
        'theme_radius_scale' => ['group' => 'appearance', 'type' => 'text', 'label' => 'Gaya Sudut Kartu & Tombol', 'is_public' => true],
    ];

    public function update(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'settings' => ['required', 'array', 'min:1'],
            'settings.*.key' => ['required', 'string', 'max:120'],
            'settings.*.value' => ['nullable', 'string', 'max:10000'],
        ]);

        foreach ($validated['settings'] as $entry) {
            $key = $entry['key'];
            $val = trim((string) ($entry['value'] ?? ''));

            if (in_array($key, self::COLOR_SETTING_KEYS, true) && $val !== '' && ! preg_match('/^#[0-9A-Fa-f]{6}$/', $val)) {
                return $this->error(
                    "Format warna hex untuk '{$key}' tidak valid. Gunakan format #RRGGBB (contoh: #006837).",
                    422,
                    [$key => ["Format warna harus berupa kode hex 6 digit (#RRGGBB)."]]
                );
            }

            if ($key === 'payment_methods_json') {
                $methods = json_decode($val, true);
                $expectedIds = ['rekening_lazisnu', 'rekening_program', 'qris_statis'];
                $actualIds = is_array($methods) ? array_values(array_map(fn ($method) => is_array($method) ? (string) ($method['id'] ?? '') : '', $methods)) : [];
                sort($expectedIds);
                sort($actualIds);

                if (! is_array($methods) || $actualIds !== $expectedIds) {
                    return $this->error(
                        'Daftar pembayaran wajib memuat tepat tiga kanal: Rekening LAZISNU, Rekening Program, dan QRIS Statis.',
                        422,
                        ['payment_methods_json' => ['Struktur tiga metode pembayaran tidak valid.']]
                    );
                }

                foreach ($methods as $method) {
                    if (! is_array($method) || ! in_array(($method['type'] ?? ''), ['bank_transfer', 'qris'], true)) {
                        return $this->error('Jenis metode pembayaran tidak valid.', 422, ['payment_methods_json' => ['Gunakan bank_transfer atau qris.']]);
                    }
                    if (($method['type'] ?? '') === 'bank_transfer') {
                        if (! is_array($method['accounts'] ?? null) || count($method['accounts']) > 10) {
                            return $this->error('Daftar rekening tidak valid.', 422, ['payment_methods_json' => ['Setiap kanal transfer harus memiliki daftar rekening (maksimal 10).']]);
                        }
                        foreach ($method['accounts'] as $account) {
                            if (! is_array($account)
                                || ! array_key_exists('bank', $account)
                                || ! array_key_exists('code', $account)
                                || ! array_key_exists('holder', $account)) {
                                return $this->error('Data rekening tidak lengkap.', 422, ['payment_methods_json' => ['Setiap rekening harus memuat bank, nomor rekening, dan nama pemilik.']]);
                            }
                        }
                    }
                }
            }

            if ($key === 'theme_radius_scale' && $val !== '' && ! in_array($val, ['compact', 'default', 'rounded'], true)) {
                return $this->error(
                    "Nilai gaya sudut '{$val}' tidak valid. Pilihan: compact, default, atau rounded.",
                    422,
                    ['theme_radius_scale' => ["Pilihan gaya sudut harus compact, default, atau rounded."]]
                );
            }
        }

        $changes = [];

        foreach ($validated['settings'] as $entry) {
            $key = $entry['key'];
            $setting = WebsiteSetting::query()->where('key', $key)->first();
            if (! $setting && isset(self::DYNAMIC_SETTING_META[$key])) {
                $meta = self::DYNAMIC_SETTING_META[$key];
                $setting = WebsiteSetting::query()->create([
                    'key' => $key,
                    'value' => $entry['value'] ?? '',
                    'group' => $meta['group'],
                    'type' => $meta['type'],
                    'label' => $meta['label'],
                    'is_public' => $meta['is_public'],
                ]);
                $changes[$key] = ['old' => null, 'new' => $entry['value'] ?? ''];
                continue;
            }

            if (! $setting) {
                continue;
            }

            $oldValue = $setting->value;
            $newValue = $entry['value'] ?? '';

            if ((string) $oldValue !== (string) $newValue) {
                $setting->update(['value' => $newValue]);
                $changes[$setting->key] = [
                    'old' => $oldValue,
                    'new' => $newValue,
                ];
            }
        }

        if (! empty($changes)) {
            ActivityLogger::record(
                action: 'update',
                module: 'settings',
                description: 'Memperbarui '.count($changes).' pengaturan website.',
                properties: ['changed_keys' => array_keys($changes), 'changes' => $changes],
                request: $request,
            );
        }

        return $this->index();
    }

    private function groupLabel(string $group): string
    {
        return match ($group) {
            'general' => 'Identitas Lembaga & Umum',
            'appearance' => 'Tampilan Website',
            'contact' => 'Kontak, Alamat & WhatsApp',
            'zakat' => 'Konfigurasi Nisab, Fitrah & Fidyah',
            'payment' => 'Rekening & Metode Pembayaran',
            'social' => 'Media Sosial & Tautan Resmi',
            'seo' => 'SEO & Metadata Website',
            default => ucfirst($group),
        };
    }
}
