<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('campaigns', function (Blueprint $table) {
            $table->longText('story')->nullable()->change();
            $table->boolean('show_overlay_text')->default(true)->after('image_url');
        });

        Schema::table('banners', function (Blueprint $table) {
            $table->string('tag', 100)->nullable()->change();
            $table->string('cta_text', 80)->nullable()->change();
            $table->boolean('show_text')->default(true)->after('image_url');
        });

        Schema::table('donations', function (Blueprint $table) {
            $table->unsignedBigInteger('base_amount')->nullable()->after('amount');
            $table->unsignedSmallInteger('unique_code')->default(0)->after('base_amount');
        });

        DB::table('donations')->whereNull('base_amount')->update([
            'base_amount' => DB::raw('amount'),
        ]);

        Schema::table('users', function (Blueprint $table) {
            $table->string('npwz', 32)->nullable()->unique()->after('phone');
            $table->timestamp('npwz_registered_at')->nullable()->after('npwz');
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropUnique(['npwz']);
            $table->dropColumn(['npwz', 'npwz_registered_at']);
        });

        Schema::table('donations', function (Blueprint $table) {
            $table->dropColumn(['base_amount', 'unique_code']);
        });

        Schema::table('banners', function (Blueprint $table) {
            $table->dropColumn('show_text');
            $table->string('tag', 100)->nullable(false)->default('')->change();
            $table->string('cta_text', 80)->nullable(false)->default('Donasi Sekarang')->change();
        });

        Schema::table('campaigns', function (Blueprint $table) {
            $table->dropColumn('show_overlay_text');
        });
    }
};
