<?php

namespace App\Http\Controllers\Api\V1\Public;

use App\Http\Controllers\Api\V1\BaseApiController;
use App\Models\PushSubscription;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PushSubscriptionController extends BaseApiController
{
    public function store(Request $request): JsonResponse
    {
        $donor = $request->user('sanctum');
        if (! $donor || $donor->user_type !== 'donor') {
            return $this->error('Fitur notifikasi hanya tersedia untuk akun donatur.', 403);
        }

        $validated = $request->validate([
            'endpoint' => ['required', 'url', 'max:2048'],
            'keys.p256dh' => ['required', 'string', 'max:512'],
            'keys.auth' => ['required', 'string', 'max:512'],
            'content_encoding' => ['nullable', 'string', 'in:aes128gcm, aesgcm'],
        ]);

        if (! str_starts_with($validated['endpoint'], 'https://')) {
            return $this->error('Endpoint notifikasi harus menggunakan HTTPS.', 422);
        }

        PushSubscription::query()->updateOrCreate(
            ['endpoint_hash' => hash('sha256', $validated['endpoint'])],
            [
                'user_id' => $donor->id,
                'endpoint' => $validated['endpoint'],
                'public_key' => $validated['keys']['p256dh'],
                'auth_token' => $validated['keys']['auth'],
                'content_encoding' => $validated['content_encoding'] ?? 'aes128gcm',
            ]
        );

        return $this->success(['subscribed' => true], 'Notifikasi Chrome berhasil diaktifkan.');
    }

    public function destroy(Request $request): JsonResponse
    {
        $donor = $request->user('sanctum');
        if (! $donor || $donor->user_type !== 'donor') {
            return $this->error('Fitur notifikasi hanya tersedia untuk akun donatur.', 403);
        }

        $validated = $request->validate([
            'endpoint' => ['required', 'url', 'max:2048'],
        ]);

        PushSubscription::query()
            ->where('user_id', $donor->id)
            ->where('endpoint_hash', hash('sha256', $validated['endpoint']))
            ->delete();

        return $this->success(['subscribed' => false], 'Notifikasi Chrome berhasil dinonaktifkan.');
    }
}
