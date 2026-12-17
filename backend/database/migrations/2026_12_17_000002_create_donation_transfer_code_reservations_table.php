<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('donation_transfer_code_reservations', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('total_amount')->unique();
            $table->foreignId('donation_id')->nullable()->constrained('donations')->nullOnDelete();
            $table->timestamp('expires_at')->index();
            $table->timestamps();
        });

        // Seed reservations from existing pending bank transfers so a new
        // request cannot reuse a nominal that is awaiting payment.
        $cutoff = now()->subHours(48);
        DB::table('donations')
            ->where('status', 'pending')
            ->where('created_at', '>=', $cutoff)
            ->where(function ($query) {
                $query->whereIn('payment_method', ['qris', 'bsi', 'bri', 'mandiri', 'bca'])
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
        Schema::dropIfExists('donation_transfer_code_reservations');
    }
};
