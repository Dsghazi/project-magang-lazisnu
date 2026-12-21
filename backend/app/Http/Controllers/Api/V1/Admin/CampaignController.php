<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Api\V1\BaseApiController;
use App\Models\Campaign;
use App\Models\CampaignUpdate;
use App\Services\ActivityLogger;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class CampaignController extends BaseApiController
{
    public function index(): JsonResponse
    {
        $campaigns = Campaign::query()
            ->with('updates')
            ->withCount('donations')
            ->orderByDesc('is_urgent')
            ->orderByDesc('id')
            ->get()
            ->map(fn (Campaign $c) => $this->transform($c));

        return $this->success($campaigns, 'Daftar program donasi berhasil dimuat.');
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'slug' => ['nullable', 'string', 'max:160', 'unique:campaigns,slug'],
            'category' => ['required', 'string', 'max:80'],
            'location' => ['required', 'string', 'max:160'],
            'badge' => ['nullable', 'string', 'max:80'],
            'image_url' => ['nullable', 'string', 'max:500'],
            'show_overlay_text' => ['sometimes', 'boolean'],
            'story' => ['nullable', 'string'],
            'target_amount' => ['required', 'integer', 'min:100000'],
            'days_left' => ['required', 'integer', 'min:0'],
            'is_urgent' => ['sometimes', 'boolean'],
            'is_featured' => ['sometimes', 'boolean'],
            'status' => ['required', 'string', Rule::in(['active', 'completed', 'draft'])],
        ]);

        $baseSlug = Str::slug($validated['slug'] ?? $validated['title']);
        $slug = $baseSlug ?: 'program-donasi';
        $suffix = 1;
        while (Campaign::query()->where('slug', $slug)->exists()) {
            $slug = "{$baseSlug}-{$suffix}";
            $suffix++;
        }

        $campaign = Campaign::query()->create([
            ...$validated,
            'story' => isset($validated['story']) && trim((string) $validated['story']) !== '' ? trim((string) $validated['story']) : null,
            'show_overlay_text' => $validated['show_overlay_text'] ?? true,
            'slug' => $slug,
            'created_by' => $request->user()?->id,
        ]);

        ActivityLogger::record(
            action: 'create',
            module: 'donations',
            description: "Membuat program donasi baru: {$campaign->title}.",
            subject: $campaign,
            request: $request,
        );

        return $this->success($this->transform($campaign->load('updates')), 'Program donasi berhasil dibuat.', 201);
    }

    public function update(Request $request, Campaign $campaign): JsonResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'slug' => ['nullable', 'string', 'max:160', Rule::unique('campaigns', 'slug')->ignore($campaign->id)],
            'category' => ['required', 'string', 'max:80'],
            'location' => ['required', 'string', 'max:160'],
            'badge' => ['nullable', 'string', 'max:80'],
            'image_url' => ['nullable', 'string', 'max:500'],
            'show_overlay_text' => ['sometimes', 'boolean'],
            'story' => ['nullable', 'string'],
            'target_amount' => ['required', 'integer', 'min:100000'],
            'days_left' => ['required', 'integer', 'min:0'],
            'is_urgent' => ['sometimes', 'boolean'],
            'is_featured' => ['sometimes', 'boolean'],
            'status' => ['required', 'string', Rule::in(['active', 'completed', 'draft'])],
        ]);

        if (! empty($validated['slug'])) {
            $validated['slug'] = Str::slug($validated['slug']);
        } else {
            unset($validated['slug']);
        }

        if (array_key_exists('story', $validated)) {
            $trimmedStory = trim((string) ($validated['story'] ?? ''));
            $validated['story'] = $trimmedStory !== '' ? $trimmedStory : null;
        }

        $campaign->update($validated);

        ActivityLogger::record(
            action: 'update',
            module: 'donations',
            description: "Memperbarui program donasi: {$campaign->title}.",
            subject: $campaign,
            request: $request,
        );

        return $this->success($this->transform($campaign->fresh()->load('updates')), 'Program donasi berhasil diperbarui.');
    }

    public function destroy(Request $request, Campaign $campaign): JsonResponse
    {
        $title = $campaign->title;
        $campaign->delete();

        ActivityLogger::record(
            action: 'delete',
            module: 'donations',
            description: "Menghapus program donasi: {$title}.",
            request: $request,
        );

        return $this->success(null, 'Program donasi berhasil dihapus.');
    }

    public function addUpdate(Request $request, Campaign $campaign): JsonResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'content' => ['nullable', 'string', 'max:5000'],
            'published_at' => ['required', 'date'],
        ]);

        $update = CampaignUpdate::query()->create([
            'campaign_id' => $campaign->id,
            ...$validated,
        ]);

        ActivityLogger::record(
            action: 'campaign_update',
            module: 'donations',
            description: "Menambahkan kabar penyaluran pada {$campaign->title}: {$update->title}.",
            subject: $campaign,
            request: $request,
        );

        return $this->success($this->transform($campaign->fresh()->load('updates')), 'Kabar penyaluran berhasil ditambahkan.', 201);
    }

    public function uploadImage(Request $request): JsonResponse
    {
        $request->validate([
            'image' => ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
        ]);

        $path = $request->file('image')->store('campaigns', 'public');

        return $this->success([
            'url' => Storage::disk('public')->url($path),
        ], 'Gambar banner program berhasil diunggah.', 201);
    }

    private function transform(Campaign $c): array
    {
        return [
            'id' => $c->id,
            'slug' => $c->slug,
            'title' => $c->title,
            'category' => $c->category,
            'location' => $c->location,
            'badge' => $c->badge,
            'image_url' => $c->image_url,
            'show_overlay_text' => (bool) ($c->show_overlay_text ?? true),
            'story' => $c->story ?? '',
            'target_amount' => $c->target_amount,
            'collected_amount' => $c->collected_amount,
            'donors_count' => $c->donors_count,
            'days_left' => $c->days_left,
            'is_urgent' => $c->is_urgent,
            'is_featured' => $c->is_featured,
            'status' => $c->status,
            'updates' => $c->updates->map(fn (CampaignUpdate $u) => [
                'id' => $u->id,
                'title' => $u->title,
                'content' => $u->content,
                'published_at' => $u->published_at?->format('Y-m-d'),
            ])->values(),
            'created_at' => $c->created_at?->toISOString(),
        ];
    }
}
