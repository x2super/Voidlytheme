<?php

use Illuminate\Support\Facades\Schema;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Database\Migrations\Migration;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('servers', function (Blueprint $table) {
            $table->timestamp('expires_at')->nullable()->after('installed_at')->index();
            $table->timestamp('auto_suspended_at')->nullable()->after('expires_at')->index();
        });
    }

    public function down(): void
    {
        Schema::table('servers', function (Blueprint $table) {
            $table->dropIndex(['expires_at']);
            $table->dropIndex(['auto_suspended_at']);
            $table->dropColumn(['expires_at', 'auto_suspended_at']);
        });
    }
};
