<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Api\V1\BaseApiController;
use App\Models\ZisService;
use App\Services\ActivityLogger;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ZisConfigController extends BaseApiController
{
    public function index(): JsonResponse
    {
        $services = ZisService::query()
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get();

        return $this->success($services, 'Daftar layanan ZIS berhasil dimuat.');
    }

    public function update(Request $request, ZisService $zisService): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'short_description' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string', 'max:5000'],
            'default_amount' => ['required', 'integer', 'min:0'],
            'nisab_info' => ['nullable', 'string', 'max:255'],
            'is_active' => ['sometimes', 'boolean'],
        ]);

        $zisService->update($validated);

        ActivityLogger::record(
            action: 'update',
            module: 'zis',
            description: "Memperbarui layanan ZIS {$zisService->name}.",
            subject: $zisService,
            properties: ['slug' => $zisService->slug, 'default_amount' => $zisService->default_amount],
            request: $request,
        );

        return $this->success($zisService->fresh(), 'Layanan ZIS berhasil diperbarui.');
    }
}
