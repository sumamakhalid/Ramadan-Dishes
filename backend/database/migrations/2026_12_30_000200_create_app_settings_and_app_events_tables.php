<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('app_settings', function (Blueprint $table) {
            $table->string('key', 50)->primary();
            $table->json('value');
            $table->timestamps();
        });

        // Daily totals only: no user, device or IP address is stored.
        Schema::create('app_events', function (Blueprint $table) {
            $table->id();
            $table->string('name', 30);
            $table->date('day');
            $table->unsignedInteger('total')->default(0);

            $table->unique(['name', 'day']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('app_events');
        Schema::dropIfExists('app_settings');
    }
};
