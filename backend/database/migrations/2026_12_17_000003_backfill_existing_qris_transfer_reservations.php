<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        // Backfill pending QRIS/custom bank transactions created before the
        // QRIS unique-code rule was activated. Safe to run after migration 000002.
        $cutoff = now()->subHours(48);

        DB::table('donations')
            ->where('status', 'pending')
            ->where('created_at', '>=', $cutoff)
            ->where(function ($query) {
                $query->where('payment_method', 'qris')
                    ->orWhere(function ($custom) {
                        $custom->where(function ($name) {
                            $name->whereRaw('LOWER(payment_method_name) LIKE ?', ['%qris%'])
                                ->orWhereRaw('LOWER(payment_method_name) LIKE ?', ['%bank%'])
                                ->orWhereRaw('LOWER(payment_method_name) LIKE ?', ['%transfer%']);
                        })
                        ->whereRaw('LOWER(payment_method_name) NOT LIKE ?', ['%manual%'])
                        ->whereRaw('LOWER(payment_method_name) NOT LIKE ?', ['%offline%'])
                        ->whereRaw('LOWER(payment_method_name) NOT LIKE ?', ['%tunai%'])
                        ->whereRaw('LOWER(payment_method_name) NOT LIKE ?', ['%cash%']);
                    });
            })
            ->orderBy('id')
            ->get(['id', 'amount', 'created_at'])
            ->each(function ($donation) {
                $createdAt = Carbon::parse($donation->created_at);

                DB::table('donation_transfer_code_reservations')->insertOrIgnore([
                    'total_amount' => $donation->amount,
                    'donation_id' => $donation->id,
                    'expires_at' => $createdAt->copy()->addHours(48),
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            });
    }

    public function down(): void
    {
        // Do not delete reservations: they may have been reused by new donations.
    }
};
