<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        // This follow-up migration also covers installations that already ran
        // the previous reservation migration before QRIS was included.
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
        // Existing reservations may have been reused by transactions created
        // after this migration, so they must not be deleted on rollback.
    }
};
