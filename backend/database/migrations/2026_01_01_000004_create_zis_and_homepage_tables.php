<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('zis_services', function (Blueprint $table) {
            $table->id();
            $table->string('name', 120);
            $table->string('slug', 120)->unique();
            $table->string('type', 40)->index(); // zakat_fitrah, zakat_maal, sedekah, fidyah
            $table->string('short_description');
            $table->text('description')->nullable();
            $table->string('icon', 50)->default('wallet');
            $table->string('color_scheme', 40)->default('emerald');
            $table->unsignedBigInteger('default_amount')->default(0);
            $table->string('nisab_info')->nullable();
            $table->boolean('is_active')->default(true)->index();
            $table->integer('sort_order')->default(0);
            $table->timestamps();
        });

        Schema::create('banners', function (Blueprint $table) {
            $table->id();
            $table->string('tag', 100);
            $table->string('title');
            $table->text('subtitle')->nullable();
            $table->string('cta_text', 80)->default('Donasi Sekarang');
            $table->string('action_type', 40)->default('campaign'); // campaign, kalkulator, url
            $table->string('campaign_slug')->nullable();
            $table->string('cta_link')->nullable();
            $table->string('bg_gradient')->default('from-[#0A4D2E] via-[#006837] to-emerald-600');
            $table->string('image_url')->nullable();
            $table->boolean('is_active')->default(true)->index();
            $table->integer('sort_order')->default(0);
            $table->timestamps();
        });

        Schema::create('impact_statistics', function (Blueprint $table) {
            $table->id();
            $table->string('label', 120);
            $table->string('value', 60);
            $table->string('unit', 60)->nullable();
            $table->string('icon', 50)->nullable();
            $table->integer('sort_order')->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('impact_statistics');
        Schema::dropIfExists('banners');
        Schema::dropIfExists('zis_services');
    }
};
