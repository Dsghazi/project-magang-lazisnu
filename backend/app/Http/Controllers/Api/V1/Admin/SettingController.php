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

    private const DYNAMIC_SETTING_META = [
        'zis_niat_fitrah' => ['group' => 'zakat', 'type' => 'textarea', 'label' => 'Bacaan Niat Zakat Fitrah (Latin)', 'is_public' => true],
        'zis_niat_maal' => ['group' => 'zakat', 'type' => 'textarea', 'label' => 'Bacaan Niat Zakat Maal (Latin)', 'is_public' => true],
        'zis_niat_sedekah' => ['group' => 'zakat', 'type' => 'textarea', 'label' => 'Ajakan & Niat Sedekah', 'is_public' => true],
        'zis_niat_fidyah' => ['group' => 'zakat', 'type' => 'textarea', 'label' => 'Bacaan Niat Fidyah (Latin)', 'is_public' => true],
        'payment_methods_json' => ['group' => 'payment', 'type' => 'textarea', 'label' => 'Daftar Rekening & QRIS Resmi (JSON)', 'is_public' => true],
    ];

    public function update(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'settings' => ['required', 'array', 'min:1'],
            'settings.*.key' => ['required', 'string', 'max:120'],
            'settings.*.value' => ['nullable', 'string', 'max:10000'],
        ]);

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
            'contact' => 'Kontak, Alamat & WhatsApp',
            'zakat' => 'Konfigurasi Nisab, Fitrah & Fidyah',
            'payment' => 'Rekening & Metode Pembayaran',
            'social' => 'Media Sosial & Tautan Resmi',
            'seo' => 'SEO & Metadata Website',
            default => ucfirst($group),
        };
    }
}
