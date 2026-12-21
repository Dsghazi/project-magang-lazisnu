<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Api\V1\BaseApiController;
use App\Models\Donation;
use App\Models\User;
use App\Services\ActivityLogger;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DonorController extends BaseApiController
{
    public function index(Request $request): JsonResponse
    {
        $perPage = min(100, max(5, (int) $request->integer('per_page', 15)));

        $query = User::query()->where('user_type', 'donor');

        if ($search = trim((string) $request->query('search', ''))) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%")
                    ->orWhere('phone', 'like', "%{$search}%")
                    ->orWhere('npwz', 'like', "%{$search}%")
                    ->orWhere('address', 'like', "%{$search}%");
            });
        }

        if ($status = trim((string) $request->query('status', ''))) {
            if ($status === 'active') {
                $query->where('is_active', true);
            } elseif ($status === 'inactive') {
                $query->where('is_active', false);
            }
        }

        if ($routine = trim((string) $request->query('routine', ''))) {
            if ($routine === 'routine') {
                $query->where('monthly_donation_amount', '>', 0);
            } elseif ($routine === 'non_routine') {
                $query->where(function ($q) {
                    $q->whereNull('monthly_donation_amount')
                        ->orWhere('monthly_donation_amount', '<=', 0);
                });
            }
        }

        $paginator = $query->latest('id')->paginate($perPage);
        $donors = $paginator->getCollection();

        $donorIds = $donors->pluck('id')->all();
        $donorEmails = $donors
            ->pluck('email')
            ->filter(fn ($e) => $e && ! str_ends_with($e, '@donatur.lazisnujombang.local'))
            ->values()
            ->all();

        $donationRows = collect();
        if (count($donorIds) > 0 || count($donorEmails) > 0) {
            $donationRows = Donation::query()
                ->where(function ($q) use ($donorIds, $donorEmails) {
                    if (count($donorIds) > 0) {
                        $q->whereIn('user_id', $donorIds);
                    }
                    if (count($donorEmails) > 0) {
                        $q->orWhereIn('donor_email', $donorEmails);
                    }
                })
                ->get(['id', 'user_id', 'donor_email', 'amount', 'status', 'created_at']);
        }

        $items = $donors->map(function (User $donor) use ($donationRows) {
            $matched = $donationRows->filter(function ($d) use ($donor) {
                if ((int) $d->user_id === (int) $donor->id) {
                    return true;
                }
                if (
                    $donor->email
                    && ! str_ends_with($donor->email, '@donatur.lazisnujombang.local')
                    && $d->donor_email
                    && strcasecmp($d->donor_email, $donor->email) === 0
                ) {
                    return true;
                }

                return false;
            });

            return $this->transformDonor($donor, $matched);
        })->values();

        $allDonorsQuery = User::query()->where('user_type', 'donor');
        $summary = [
            'total_donors' => (clone $allDonorsQuery)->count(),
            'active_donors' => (clone $allDonorsQuery)->where('is_active', true)->count(),
            'routine_donors' => (clone $allDonorsQuery)->where('monthly_donation_amount', '>', 0)->count(),
            'total_monthly_commitment' => (int) (clone $allDonorsQuery)->sum('monthly_donation_amount'),
        ];

        return $this->success(
            $items,
            'Daftar donatur berhasil dimuat.',
            200,
            [
                'current_page' => $paginator->currentPage(),
                'last_page' => $paginator->lastPage(),
                'per_page' => $paginator->perPage(),
                'total' => $paginator->total(),
                'summary' => $summary,
            ]
        );
    }

    public function show(User $user): JsonResponse
    {
        if ($user->user_type !== 'donor') {
            return $this->error('Akun bukan merupakan akun donatur.', 404);
        }

        $donations = Donation::query()
            ->with('campaign:id,title,slug,category')
            ->where(function ($q) use ($user) {
                $q->where('user_id', $user->id);
                if ($user->email && ! str_ends_with($user->email, '@donatur.lazisnujombang.local')) {
                    $q->orWhere('donor_email', $user->email);
                }
            })
            ->latest('created_at')
            ->get();

        return $this->success([
            'donor' => $this->transformDonor($user, $donations),
            'donations' => $donations->map(fn (Donation $d) => [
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
                'created_at' => $d->created_at?->toISOString(),
            ])->values(),
        ], 'Detail donatur berhasil dimuat.');
    }

    public function toggleStatus(Request $request, User $user): JsonResponse
    {
        if ($user->user_type !== 'donor') {
            return $this->error('Akun bukan merupakan akun donatur.', 404);
        }

        $user->is_active = ! $user->is_active;
        $user->save();

        if (! $user->is_active) {
            $user->tokens()->delete();
        }

        ActivityLogger::record(
            action: 'toggle_donor_status',
            module: 'donors',
            description: ($user->is_active ? 'Mengaktifkan' : 'Menonaktifkan')." akun donatur {$user->name}.",
            subject: $user,
            properties: ['is_active' => $user->is_active],
            request: $request,
        );

        $donations = Donation::query()
            ->where(function ($q) use ($user) {
                $q->where('user_id', $user->id);
                if ($user->email && ! str_ends_with($user->email, '@donatur.lazisnujombang.local')) {
                    $q->orWhere('donor_email', $user->email);
                }
            })
            ->get(['id', 'user_id', 'donor_email', 'amount', 'status', 'created_at']);

        return $this->success(
            $this->transformDonor($user, $donations),
            'Status akun donatur berhasil diperbarui.'
        );
    }

    private function transformDonor(User $donor, $donations): array
    {
        $verified = $donations->where('status', 'verified');
        $latest = $donations->sortByDesc('created_at')->first();
        $isAutoEmail = $donor->email && str_ends_with($donor->email, '@donatur.lazisnujombang.local');

        return [
            'id' => $donor->id,
            'name' => $donor->name,
            'email' => $isAutoEmail ? null : $donor->email,
            'phone' => $donor->phone,
            'avatar_url' => $donor->avatarUrl(),
            'npwz' => $donor->npwz,
            'npwz_registered_at' => $donor->npwz_registered_at?->toISOString(),
            'address' => $donor->address,
            'monthly_donation_amount' => $donor->monthly_donation_amount,
            'is_active' => $donor->is_active,
            'is_auto_email' => $isAutoEmail,
            'donations_count' => $donations->count(),
            'verified_donations_count' => $verified->count(),
            'total_donated' => (int) $verified->sum('amount'),
            'last_donation_at' => $latest?->created_at?->toISOString(),
            'last_login_at' => $donor->last_login_at?->toISOString(),
            'created_at' => $donor->created_at?->toISOString(),
        ];
    }
}

