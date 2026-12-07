<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('donations', function (Blueprint $table) {
            $table->string('zis_type', 40)->nullable()->after('campaign_id')->index();
            $table->string('zis_service_name', 120)->nullable()->after('zis_type');
            $table->string('donor_salutation', 20)->nullable()->after('user_id');
            $table->string('payment_proof_note', 255)->nullable()->after('payment_proof_url');
            $table->timestamp('payment_confirmed_at')->nullable()->after('verified_at');
        });
    }

    public function down(): void
    {
        Schema::table('donations', function (Blueprint $table) {
            $table->dropColumn([
                'zis_type',
                'zis_service_name',
                'donor_salutation',
                'payment_proof_note',
                'payment_confirmed_at',
            ]);
        });
    }
};
