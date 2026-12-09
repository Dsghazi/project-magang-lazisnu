<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Api\V1\BaseApiController;
use App\Models\ContactMessage;
use App\Services\ActivityLogger;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class ContactMessageController extends BaseApiController
{
    public function index(Request $request): JsonResponse
    {
        $query = ContactMessage::query();

        if ($status = trim((string) $request->query('status', ''))) {
            if ($status !== 'all') {
                $query->where('status', $status);
            }
        }

        return $this->success($query->latest('id')->get(), 'Daftar pesan kontak berhasil dimuat.');
    }

    public function updateStatus(Request $request, ContactMessage $contactMessage): JsonResponse
    {
        $validated = $request->validate([
            'status' => ['required', 'string', Rule::in(['unread', 'read', 'replied'])],
        ]);

        $contactMessage->update([
            'status' => $validated['status'],
            'replied_at' => $validated['status'] === 'replied' ? ($contactMessage->replied_at ?? now()) : $contactMessage->replied_at,
        ]);

        ActivityLogger::record(
            action: 'update_status',
            module: 'content',
            description: "Memperbarui status pesan kontak dari {$contactMessage->name} menjadi {$validated['status']}.",
            subject: $contactMessage,
            request: $request,
        );

        return $this->success($contactMessage->fresh(), 'Status pesan berhasil diperbarui.');
    }

    public function reply(Request $request, ContactMessage $contactMessage): JsonResponse
    {
        $validated = $request->validate([
            'admin_reply' => ['required', 'string', 'max:3000'],
            'is_public' => ['sometimes', 'boolean'],
        ]);

        $isPublic = array_key_exists('is_public', $validated)
            ? (bool) $validated['is_public']
            : true;

        $contactMessage->update([
            'admin_reply' => trim($validated['admin_reply']),
            'is_public' => $isPublic,
            'status' => 'replied',
            'replied_at' => now(),
        ]);

        ActivityLogger::record(
            action: 'reply',
            module: 'content',
            description: "Membalas pesan kontak dari {$contactMessage->name} ({$contactMessage->subject}).",
            subject: $contactMessage,
            request: $request,
        );

        return $this->success($contactMessage->fresh(), 'Balasan pesan kontak berhasil disimpan.');
    }

    public function destroy(ContactMessage $contactMessage): JsonResponse
    {
        $contactMessage->delete();

        return $this->success(null, 'Pesan kontak berhasil dihapus.');
    }
}
