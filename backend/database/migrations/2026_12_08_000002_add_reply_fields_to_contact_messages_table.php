<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('contact_messages', function (Blueprint $table) {
            if (! Schema::hasColumn('contact_messages', 'admin_reply')) {
                $table->text('admin_reply')->nullable()->after('message');
            }
            if (! Schema::hasColumn('contact_messages', 'is_public')) {
                $table->boolean('is_public')->default(true)->after('admin_reply');
            }
            if (! Schema::hasColumn('contact_messages', 'replied_at')) {
                $table->timestamp('replied_at')->nullable()->after('status');
            }
        });
    }

    public function down(): void
    {
        Schema::table('contact_messages', function (Blueprint $table) {
            $drop = [];
            if (Schema::hasColumn('contact_messages', 'admin_reply')) {
                $drop[] = 'admin_reply';
            }
            if (Schema::hasColumn('contact_messages', 'is_public')) {
                $drop[] = 'is_public';
            }
            if (! empty($drop)) {
                $table->dropColumn($drop);
            }
        });
    }
};
