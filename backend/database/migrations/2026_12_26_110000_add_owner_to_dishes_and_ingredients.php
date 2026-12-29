<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/** Recipes someone saved from Ask the Chef belong to them; nobody else sees those or their ingredients. */
return new class extends Migration
{
    public function up(): void
    {
        foreach (['dishes', 'ingredients'] as $name) {
            Schema::table($name, fn (Blueprint $table) => $table->foreignId('user_id')->nullable()->index()->constrained()->cascadeOnDelete());
        }
    }

    public function down(): void
    {
        foreach (['dishes', 'ingredients'] as $name) {
            Schema::table($name, function (Blueprint $table) {
                $table->dropForeign(['user_id']);
                $table->dropIndex(['user_id']);
                $table->dropColumn('user_id');
            });
        }
    }
};
