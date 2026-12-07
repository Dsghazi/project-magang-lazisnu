<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('campaigns', function (Blueprint $table) {
            $table->id();
            $table->string('slug', 160)->unique();
            $table->string('title');
            $table->string('category', 80)->index();
            $table->string('location', 160);
            $table->string('badge', 80)->nullable();
            $table->string('image_url')->nullable();
            $table->longText('story');
            $table->unsignedBigInteger('target_amount');
            $table->unsignedBigInteger('collected_amount')->default(0);
            $table->unsignedInteger('donors_count')->default(0);
            $table->unsignedInteger('days_left')->default(30);
            $table->boolean('is_urgent')->default(false)->index();
            $table->boolean('is_featured')->default(false);
            $table->string('status', 30)->default('active')->index(); // active, completed, draft
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });

        Schema::create('campaign_updates', function (Blueprint $table) {
            $table->id();
            $table->foreignId('campaign_id')->constrained('campaigns')->cascadeOnDelete();
            $table->string('title');
            $table->text('content')->nullable();
            $table->date('published_at');
            $table->timestamps();
        });

        Schema::create('donations', function (Blueprint $table) {
            $table->id();
            $table->string('invoice_number', 50)->unique();
            $table->foreignId('campaign_id')->constrained('campaigns')->cascadeOnDelete();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('donor_name', 150);
            $table->boolean('is_anonymous')->default(false);
            $table->string('donor_whatsapp', 30)->nullable();
            $table->string('donor_email', 150)->nullable();
            $table->unsignedBigInteger('amount');
            $table->string('payment_method', 40)->default('qris');
            $table->string('payment_method_name', 120);
            $table->string('payment_proof_url')->nullable();
            $table->text('prayer')->nullable();
            $table->unsignedInteger('aamiin_count')->default(0);
            $table->string('status', 30)->default('verified')->index(); // pending, verified, rejected
            $table->foreignId('verified_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('verified_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('donations');
        Schema::dropIfExists('campaign_updates');
        Schema::dropIfExists('campaigns');
    }
};
