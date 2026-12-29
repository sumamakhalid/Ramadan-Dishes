<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/** Marks dishes the AI wrote, so the app can say that nobody has tested them. */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('dishes', fn (Blueprint $table) => $table->boolean('is_ai')->default(false));
    }

    public function down(): void
    {
        Schema::table('dishes', fn (Blueprint $table) => $table->dropColumn('is_ai'));
    }
};
