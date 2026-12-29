<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * The admin repeater renumbers steps one row at a time when they are reordered,
 * so two steps briefly share a number. A plain index keeps lookups fast without
 * rejecting that intermediate state; step numbers are always rewritten 1..n.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('steps', function (Blueprint $table) {
            $table->index(['dish_id', 'step_number']);
        });
        Schema::table('steps', function (Blueprint $table) {
            $table->dropUnique(['dish_id', 'step_number']);
        });
    }

    public function down(): void
    {
        Schema::table('steps', function (Blueprint $table) {
            $table->unique(['dish_id', 'step_number']);
        });
        Schema::table('steps', function (Blueprint $table) {
            $table->dropIndex(['dish_id', 'step_number']);
        });
    }
};
