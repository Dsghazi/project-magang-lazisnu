<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Api\V1\BaseApiController;
use App\Models\Gallery;
use App\Models\News;
use App\Models\NewsCategory;
use App\Services\ActivityLogger;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class PublicationController extends BaseApiController
{
    public function indexNews(): JsonResponse
    {
        $items = News::query()
            ->with(['category:id,name,slug', 'author:id,name'])
            ->latest('published_at')
            ->latest('id')
            ->get()
            ->map(fn (News $n) => $this->transformNews($n));

        return $this->success($items, 'Daftar berita berhasil dimuat.');
    }

    public function storeNews(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'news_category_id' => ['nullable', 'exists:news_categories,id'],
            'summary' => ['required', 'string', 'max:1000'],
            'content' => ['required', 'string'],
            'image_url' => ['nullable', 'string', 'max:500'],
            'status' => ['required', 'string', Rule::in(['published', 'draft'])],
            'published_at' => ['nullable', 'date'],
        ]);

        $baseSlug = Str::slug($validated['title']) ?: 'berita-lazisnu';
        $slug = $baseSlug;
        $i = 1;
        while (News::query()->where('slug', $slug)->exists()) {
            $slug = "{$baseSlug}-{$i}";
            $i++;
        }

        $news = News::query()->create([
            ...$validated,
            'slug' => $slug,
            'author_id' => $request->user()?->id,
            'published_at' => $validated['published_at'] ?? now(),
        ]);

        ActivityLogger::record(
            action: 'create',
            module: 'content',
            description: "Menerbitkan berita: {$news->title}.",
            subject: $news,
            request: $request,
        );

        return $this->success($this->transformNews($news->load(['category:id,name,slug', 'author:id,name'])), 'Berita berhasil dibuat.', 201);
    }

    public function updateNews(Request $request, News $news): JsonResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'news_category_id' => ['nullable', 'exists:news_categories,id'],
            'summary' => ['required', 'string', 'max:1000'],
            'content' => ['required', 'string'],
            'image_url' => ['nullable', 'string', 'max:500'],
            'status' => ['required', 'string', Rule::in(['published', 'draft'])],
            'published_at' => ['nullable', 'date'],
        ]);

        $news->update($validated);

        ActivityLogger::record(
            action: 'update',
            module: 'content',
            description: "Memperbarui berita: {$news->title}.",
            subject: $news,
            request: $request,
        );

        return $this->success($this->transformNews($news->fresh()->load(['category:id,name,slug', 'author:id,name'])), 'Berita berhasil diperbarui.');
    }

    public function destroyNews(Request $request, News $news): JsonResponse
    {
        $title = $news->title;
        $news->delete();

        ActivityLogger::record(
            action: 'delete',
            module: 'content',
            description: "Menghapus berita: {$title}.",
            request: $request,
        );

        return $this->success(null, 'Berita berhasil dihapus.');
    }

    public function indexCategories(): JsonResponse
    {
        $categories = NewsCategory::query()->withCount('news')->orderBy('name')->get();

        return $this->success($categories);
    }

    public function storeCategory(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'description' => ['nullable', 'string', 'max:255'],
        ]);

        $baseSlug = Str::slug($validated['name']) ?: 'kategori';
        $slug = $baseSlug;
        $i = 1;
        while (NewsCategory::query()->where('slug', $slug)->exists()) {
            $slug = "{$baseSlug}-{$i}";
            $i++;
        }

        $category = NewsCategory::query()->create([...$validated, 'slug' => $slug]);

        return $this->success($category->loadCount('news'), 'Kategori berita berhasil dibuat.', 201);
    }

    public function updateCategory(Request $request, NewsCategory $newsCategory): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'description' => ['nullable', 'string', 'max:255'],
        ]);

        $newsCategory->update($validated);

        return $this->success($newsCategory->fresh()->loadCount('news'), 'Kategori berita berhasil diperbarui.');
    }

    public function destroyCategory(NewsCategory $newsCategory): JsonResponse
    {
        $newsCategory->delete();

        return $this->success(null, 'Kategori berita berhasil dihapus.');
    }

    public function indexGalleries(): JsonResponse
    {
        return $this->success(Gallery::query()->latest('id')->get());
    }

    public function storeGallery(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'type' => ['required', 'string', Rule::in(['photo', 'video'])],
            'media_url' => ['required', 'string', 'max:500'],
            'thumbnail_url' => ['nullable', 'string', 'max:500'],
            'caption' => ['nullable', 'string', 'max:2000'],
            'category' => ['nullable', 'string', 'max:80'],
            'is_active' => ['sometimes', 'boolean'],
        ]);

        $gallery = Gallery::query()->create($validated);

        ActivityLogger::record(
            action: 'create',
            module: 'content',
            description: "Menambahkan galeri ({$gallery->type}): {$gallery->title}.",
            subject: $gallery,
            request: $request,
        );

        return $this->success($gallery, 'Item galeri berhasil ditambahkan.', 201);
    }

    public function updateGallery(Request $request, Gallery $gallery): JsonResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'type' => ['required', 'string', Rule::in(['photo', 'video'])],
            'media_url' => ['required', 'string', 'max:500'],
            'thumbnail_url' => ['nullable', 'string', 'max:500'],
            'caption' => ['nullable', 'string', 'max:2000'],
            'category' => ['nullable', 'string', 'max:80'],
            'is_active' => ['sometimes', 'boolean'],
        ]);

        $gallery->update($validated);

        return $this->success($gallery->fresh(), 'Item galeri berhasil diperbarui.');
    }

    public function destroyGallery(Gallery $gallery): JsonResponse
    {
        $gallery->delete();

        return $this->success(null, 'Item galeri berhasil dihapus.');
    }

    public function uploadImage(Request $request): JsonResponse
    {
        $request->validate([
            'image' => ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'folder' => ['nullable', 'string', Rule::in(['news', 'galleries'])],
        ]);

        $folder = $request->input('folder', 'galleries');
        $path = $request->file('image')->store($folder, 'public');

        return $this->success([
            'url' => Storage::disk('public')->url($path),
        ], 'Gambar berhasil diunggah.', 201);
    }

    private function transformNews(News $n): array
    {
        return [
            'id' => $n->id,
            'news_category_id' => $n->news_category_id,
            'category_name' => $n->category?->name ?? 'Berita NU',
            'author_name' => $n->author?->name ?? 'Administrator',
            'title' => $n->title,
            'slug' => $n->slug,
            'summary' => $n->summary,
            'content' => $n->content,
            'image_url' => $n->image_url,
            'status' => $n->status,
            'published_at' => $n->published_at?->format('Y-m-d'),
            'created_at' => $n->created_at?->toISOString(),
        ];
    }
}
