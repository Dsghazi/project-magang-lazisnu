<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Api\V1\BaseApiController;
use App\Models\Donation;
use App\Services\ActivityLogger;
use App\Services\DonorNotificationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class DonationController extends BaseApiController
{
    public function index(Request $request): JsonResponse
    {
        $query = Donation::query()->with(['campaign:id,title,slug,category', 'verifier:id,name']);

        if ($status = trim((string) $request->query('status', ''))) {
            if ($status !== 'all') {
                $query->where('status', $status);
            }
        }

        if ($zisType = trim((string) $request->query('zis_type', ''))) {
            if ($zisType === 'campaign') {
                $query->whereNull('zis_type');
            } elseif ($zisType !== 'all') {
                $query->where('zis_type', $zisType);
            }
        }

        if ($search = trim((string) $request->query('search', ''))) {
            $query->where(function ($q) use ($search) {
                $q->where('invoice_number', 'like', "%{$search}%")
                    ->orWhere('donor_name', 'like', "%{$search}%")
                    ->orWhere('donor_whatsapp', 'like', "%{$search}%")
                    ->orWhere('donor_email', 'like', "%{$search}%");
            });
        }

        $donations = $query->latest('created_at')->limit(100)->get()->map(fn (Donation $d) => $this->transform($d));

        return $this->success($donations, 'Daftar transaksi donasi berhasil dimuat.');
    }

    public function show(Donation $donation): JsonResponse
    {
        $donation->load(['campaign:id,title,slug,category', 'verifier:id,name']);

        return $this->success($this->transform($donation));
    }

    public function verify(Request $request, Donation $donation): JsonResponse
    {
        $wasVerified = $donation->status === 'verified';

        DB::transaction(function () use ($request, $donation, $wasVerified) {
            $donation->update([
                'status' => 'verified',
                'verified_by' => $request->user()?->id,
                'verified_at' => now(),
            ]);

            if (! $wasVerified && $donation->campaign) {
                $donation->campaign->increment('collected_amount', $donation->amount);
                $donation->campaign->increment('donors_count');
            }
        });

        ActivityLogger::record(
            action: 'verify_donation',
            module: 'donations',
            description: "Memverifikasi transaksi {$donation->invoice_number} sebesar Rp ".number_format($donation->amount, 0, ',', '.').".",
            subject: $donation,
            request: $request,
        );

        if (! $wasVerified) {
            app(DonorNotificationService::class)->sendDonationVerified($donation->fresh());
        }

        return $this->success(
            $this->transform($donation->fresh()->load(['campaign:id,title,slug,category', 'verifier:id,name'])),
            'Transaksi donasi berhasil diverifikasi.'
        );
    }

    public function reject(Request $request, Donation $donation): JsonResponse
    {
        $wasVerified = $donation->status === 'verified';

        DB::transaction(function () use ($request, $donation, $wasVerified) {
            $donation->update([
                'status' => 'rejected',
                'verified_by' => $request->user()?->id,
                'verified_at' => now(),
            ]);

            if ($wasVerified && $donation->campaign) {
                $newCollected = max(0, $donation->campaign->collected_amount - $donation->amount);
                $newCount = max(0, $donation->campaign->donors_count - 1);
                $donation->campaign->update([
                    'collected_amount' => $newCollected,
                    'donors_count' => $newCount,
                ]);
            }

            if (! $wasVerified && (int) $donation->unique_code > 0) {
                DB::table('donation_transfer_code_reservations')
                    ->where('total_amount', $donation->amount)
                    ->update(['expires_at' => now(), 'updated_at' => now()]);
            }
        });

        ActivityLogger::record(
            action: 'reject_donation',
            module: 'donations',
            description: "Menolak transaksi {$donation->invoice_number}.",
            subject: $donation,
            request: $request,
        );

        return $this->success(
            $this->transform($donation->fresh()->load(['campaign:id,title,slug,category', 'verifier:id,name'])),
            'Transaksi donasi ditandai ditolak.'
        );
    }

    private function transform(Donation $d): array
    {
        return [
            'id' => $d->id,
            'invoice_number' => $d->invoice_number,
            'zis_type' => $d->zis_type,
            'zis_service_name' => $d->zis_service_name,
            'donor_salutation' => $d->donor_salutation,
            'donor_name' => $d->donor_name,
            'is_anonymous' => $d->is_anonymous,
            'donor_whatsapp' => $d->donor_whatsapp,
            'donor_email' => $d->donor_email,
            'amount' => $d->amount,
            'base_amount' => $d->base_amount ?? $d->amount,
            'unique_code' => (int) ($d->unique_code ?? 0),
            'payment_method' => $d->payment_method,
            'payment_method_name' => $d->payment_method_name,
            'payment_proof_url' => $d->payment_proof_url,
            'payment_proof_note' => $d->payment_proof_note,
            'payment_confirmed_at' => $d->payment_confirmed_at?->toISOString(),
            'prayer' => $d->prayer,
            'status' => $d->status,
            'campaign' => $d->campaign ? [
                'id' => $d->campaign->id,
                'slug' => $d->campaign->slug,
                'title' => $d->campaign->title,
                'category' => $d->campaign->category,
            ] : null,
            'verifier_name' => $d->verifier?->name,
            'verified_at' => $d->verified_at?->toISOString(),
            'created_at' => $d->created_at?->toISOString(),
        ];
    }
}
