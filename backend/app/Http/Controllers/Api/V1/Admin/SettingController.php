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

    public function update(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'settings' => ['required', 'array', 'min:1'],
            'settings.*.key' => ['required', 'string', 'exists:website_settings,key'],
            'settings.*.value' => ['nullable', 'string', 'max:5000'],
        ]);

        $changes = [];

        foreach ($validated['settings'] as $entry) {
            $setting = WebsiteSetting::query()->where('key', $entry['key'])->first();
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
            'social' => 'Media Sosial & Tautan Resmi',
            'seo' => 'SEO & Metadata Website',
            default => ucfirst($group),
        };
    }
}
