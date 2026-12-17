<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Api\V1\BaseApiController;
use App\Models\Banner;
use App\Models\ImpactStatistic;
use App\Models\OrganizationMember;
use App\Models\OrganizationProfile;
use App\Services\ActivityLogger;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class ContentController extends BaseApiController
{
    public function index(): JsonResponse
    {
        return $this->success([
            'profiles' => OrganizationProfile::query()->orderBy('id')->get(),
            'members' => OrganizationMember::query()->orderBy('sort_order')->orderBy('id')->get(),
            'banners' => Banner::query()->orderBy('sort_order')->orderBy('id')->get(),
            'statistics' => ImpactStatistic::query()->orderBy('sort_order')->orderBy('id')->get(),
        ], 'Data konten lembaga & beranda berhasil dimuat.');
    }

    public function updateProfile(Request $request, string $sectionKey): JsonResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'content' => ['required', 'string'],
        ]);

        $profile = OrganizationProfile::query()->updateOrCreate(
            ['section_key' => $sectionKey],
            $validated
        );

        ActivityLogger::record(
            action: 'update',
            module: 'content',
            description: "Memperbarui profil lembaga ({$sectionKey}).",
            subject: $profile,
            request: $request,
        );

        return $this->success($profile, 'Profil lembaga berhasil disimpan.');
    }

    public function storeMember(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:150'],
            'position' => ['required', 'string', 'max:150'],
            'division' => ['nullable', 'string', 'max:120'],
            'sort_order' => ['integer', 'min:0'],
            'is_active' => ['sometimes', 'boolean'],
        ]);

        $member = OrganizationMember::query()->create($validated);

        return $this->success($member, 'Pengurus berhasil ditambahkan.', 201);
    }

    public function updateMember(Request $request, OrganizationMember $organizationMember): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:150'],
            'position' => ['required', 'string', 'max:150'],
            'division' => ['nullable', 'string', 'max:120'],
            'sort_order' => ['integer', 'min:0'],
            'is_active' => ['sometimes', 'boolean'],
        ]);

        $organizationMember->update($validated);

        return $this->success($organizationMember->fresh(), 'Data pengurus berhasil diperbarui.');
    }

    public function destroyMember(OrganizationMember $organizationMember): JsonResponse
    {
        $organizationMember->delete();

        return $this->success(null, 'Data pengurus berhasil dihapus.');
    }

    public function storeBanner(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'tag' => ['nullable', 'string', 'max:100'],
            'title' => [$request->boolean('show_text', true) ? 'required' : 'nullable', 'string', 'max:255'],
            'subtitle' => ['nullable', 'string', 'max:1000'],
            'cta_text' => ['nullable', 'string', 'max:80'],
            'action_type' => ['required', 'string', 'in:campaign,kalkulator,url'],
            'campaign_slug' => [$request->input('action_type') === 'campaign' ? 'required' : 'nullable', 'string', 'max:160', 'exists:campaigns,slug'],
            'cta_link' => [$request->input('action_type') === 'url' ? 'required' : 'nullable', 'string', 'max:500', function ($attribute, $value, $fail) {
                if ($value === null || trim((string) $value) === '') {
                    return;
                }

                $link = trim((string) $value);
                $isInternalPath = str_starts_with($link, '/') && ! str_starts_with($link, '//');
                $isSecureExternalUrl = filter_var($link, FILTER_VALIDATE_URL)
                    && strtolower((string) parse_url($link, PHP_URL_SCHEME)) === 'https';

                if (! $isInternalPath && ! $isSecureExternalUrl) {
                    $fail('Link banner harus berupa path internal (contoh: /npwz) atau URL HTTPS yang valid.');
                }
            }],
            'bg_gradient' => ['nullable', 'string', 'max:180'],
            'image_url' => [$request->boolean('show_text', true) ? 'nullable' : 'required', 'string', 'max:500'],
            'show_text' => ['sometimes', 'boolean'],
            'sort_order' => ['integer', 'min:0'],
            'is_active' => ['sometimes', 'boolean'],
        ]);

        $validated['bg_gradient'] = ! empty($validated['bg_gradient'])
            ? $validated['bg_gradient']
            : 'from-nu-green-dark to-nu-green';
        $validated['show_text'] = $validated['show_text'] ?? true;

        $banner = Banner::query()->create($validated);

        return $this->success($banner, 'Banner beranda berhasil ditambahkan.', 201);
    }

    public function updateBanner(Request $request, Banner $banner): JsonResponse
    {
        $showText = $request->boolean('show_text', (bool) $banner->show_text);
        $validated = $request->validate([
            'tag' => ['nullable', 'string', 'max:100'],
            'title' => [$showText ? 'required' : 'nullable', 'string', 'max:255'],
            'subtitle' => ['nullable', 'string', 'max:1000'],
            'cta_text' => ['nullable', 'string', 'max:80'],
            'action_type' => ['required', 'string', 'in:campaign,kalkulator,url'],
            'campaign_slug' => [$request->input('action_type') === 'campaign' ? 'required' : 'nullable', 'string', 'max:160', 'exists:campaigns,slug'],
            'cta_link' => [$request->input('action_type') === 'url' ? 'required' : 'nullable', 'string', 'max:500', function ($attribute, $value, $fail) {
                if ($value === null || trim((string) $value) === '') {
                    return;
                }

                $link = trim((string) $value);
                $isInternalPath = str_starts_with($link, '/') && ! str_starts_with($link, '//');
                $isSecureExternalUrl = filter_var($link, FILTER_VALIDATE_URL)
                    && strtolower((string) parse_url($link, PHP_URL_SCHEME)) === 'https';

                if (! $isInternalPath && ! $isSecureExternalUrl) {
                    $fail('Link banner harus berupa path internal (contoh: /npwz) atau URL HTTPS yang valid.');
                }
            }],
            'bg_gradient' => ['nullable', 'string', 'max:180'],
            'image_url' => [$showText ? 'nullable' : 'required', 'string', 'max:500'],
            'show_text' => ['sometimes', 'boolean'],
            'sort_order' => ['integer', 'min:0'],
            'is_active' => ['sometimes', 'boolean'],
        ]);

        if (empty($validated['bg_gradient'])) {
            $validated['bg_gradient'] = 'from-nu-green-dark to-nu-green';
        }

        $banner->update($validated);

        return $this->success($banner->fresh(), 'Banner beranda berhasil diperbarui.');
    }

    public function destroyBanner(Banner $banner): JsonResponse
    {
        $banner->delete();

        return $this->success(null, 'Banner beranda berhasil dihapus.');
    }

    public function uploadBannerImage(Request $request): JsonResponse
    {
        $request->validate([
            'image' => ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
        ]);

        $path = $request->file('image')->store('banners', 'public');

        return $this->success([
            'url' => Storage::disk('public')->url($path),
        ], 'Foto banner berhasil diunggah.', 201);
    }

    public function storeStatistic(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'label' => ['required', 'string', 'max:120'],
            'value' => ['required', 'string', 'max:60'],
            'unit' => ['nullable', 'string', 'max:60'],
            'sort_order' => ['integer', 'min:0'],
            'is_active' => ['sometimes', 'boolean'],
        ]);

        $stat = ImpactStatistic::query()->create($validated);

        return $this->success($stat, 'Statistik dampak berhasil ditambahkan.', 201);
    }

    public function updateStatistic(Request $request, ImpactStatistic $impactStatistic): JsonResponse
    {
        $validated = $request->validate([
            'label' => ['required', 'string', 'max:120'],
            'value' => ['required', 'string', 'max:60'],
            'unit' => ['nullable', 'string', 'max:60'],
            'sort_order' => ['integer', 'min:0'],
            'is_active' => ['sometimes', 'boolean'],
        ]);

        $impactStatistic->update($validated);

        return $this->success($impactStatistic->fresh(), 'Statistik dampak berhasil diperbarui.');
    }

    public function destroyStatistic(ImpactStatistic $impactStatistic): JsonResponse
    {
        $impactStatistic->delete();

        return $this->success(null, 'Statistik dampak berhasil dihapus.');
    }
}
