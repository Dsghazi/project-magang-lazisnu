<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Api\V1\BaseApiController;
use App\Models\Faq;
use App\Services\ActivityLogger;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class FaqController extends BaseApiController
{
    public function index(Request $request): JsonResponse
    {
        $query = Faq::query()->orderBy('sort_order')->orderBy('id');

        if ($category = trim((string) $request->query('category', ''))) {
            if ($category !== 'Semua') {
                $query->where('category', $category);
            }
        }

        if ($search = trim((string) $request->query('search', ''))) {
            $query->where(function ($q) use ($search) {
                $q->where('question', 'like', "%{$search}%")
                    ->orWhere('answer', 'like', "%{$search}%")
                    ->orWhere('category', 'like', "%{$search}%");
            });
        }

        return $this->success($query->get(), 'Daftar FAQ berhasil dimuat.');
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'category' => ['nullable', 'string', 'max:120'],
            'question' => ['required', 'string', 'max:255'],
            'answer' => ['required', 'string'],
            'cta_label' => ['nullable', 'string', 'max:80'],
            'cta_url' => ['nullable', 'string', 'max:255'],
            'sort_order' => ['integer', 'min:0'],
            'is_active' => ['sometimes', 'boolean'],
        ]);

        $faq = Faq::query()->create([
            'category' => filled($validated['category'] ?? null) ? trim((string) $validated['category']) : null,
            'question' => trim($validated['question']),
            'answer' => trim($validated['answer']),
            'cta_label' => filled($validated['cta_label'] ?? null) ? trim((string) $validated['cta_label']) : null,
            'cta_url' => filled($validated['cta_url'] ?? null) ? trim((string) $validated['cta_url']) : null,
            'sort_order' => $validated['sort_order'] ?? 0,
            'is_active' => $validated['is_active'] ?? true,
        ]);

        ActivityLogger::record(
            action: 'create',
            module: 'content',
            description: "Menambahkan FAQ: {$faq->question}",
            subject: $faq,
            request: $request,
        );

        return $this->success($faq, 'FAQ berhasil ditambahkan.', 201);
    }

    public function update(Request $request, Faq $faq): JsonResponse
    {
        $validated = $request->validate([
            'category' => ['sometimes', 'nullable', 'string', 'max:120'],
            'question' => ['sometimes', 'required', 'string', 'max:255'],
            'answer' => ['sometimes', 'required', 'string'],
            'cta_label' => ['sometimes', 'nullable', 'string', 'max:80'],
            'cta_url' => ['sometimes', 'nullable', 'string', 'max:255'],
            'sort_order' => ['sometimes', 'integer', 'min:0'],
            'is_active' => ['sometimes', 'boolean'],
        ]);

        $payload = [];
        if (array_key_exists('category', $validated)) {
            $payload['category'] = filled($validated['category']) ? trim((string) $validated['category']) : null;
        }
        if (array_key_exists('question', $validated)) {
            $payload['question'] = trim((string) $validated['question']);
        }
        if (array_key_exists('answer', $validated)) {
            $payload['answer'] = trim((string) $validated['answer']);
        }
        if (array_key_exists('cta_label', $validated)) {
            $payload['cta_label'] = filled($validated['cta_label']) ? trim((string) $validated['cta_label']) : null;
        }
        if (array_key_exists('cta_url', $validated)) {
            $payload['cta_url'] = filled($validated['cta_url']) ? trim((string) $validated['cta_url']) : null;
        }
        if (array_key_exists('sort_order', $validated)) {
            $payload['sort_order'] = $validated['sort_order'];
        }
        if (array_key_exists('is_active', $validated)) {
            $payload['is_active'] = $validated['is_active'];
        }

        $faq->update($payload);

        ActivityLogger::record(
            action: 'update',
            module: 'content',
            description: "Memperbarui FAQ: {$faq->question}",
            subject: $faq,
            request: $request,
        );

        return $this->success($faq->fresh(), 'FAQ berhasil diperbarui.');
    }

    public function destroy(Request $request, Faq $faq): JsonResponse
    {
        $question = $faq->question;
        $faq->delete();

        ActivityLogger::record(
            action: 'delete',
            module: 'content',
            description: "Menghapus FAQ: {$question}",
            request: $request,
        );

        return $this->success(null, 'FAQ berhasil dihapus.');
    }
}
