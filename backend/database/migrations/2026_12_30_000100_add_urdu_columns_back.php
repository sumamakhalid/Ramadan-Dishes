<?php

use App\Services\Content\UrduTexts;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Brings back the Urdu columns removed on 23 December. They are nullable: the
 * API answers in English where a text has no Urdu yet.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('categories', fn (Blueprint $table) => $table->string('name_ur')->nullable());
        Schema::table('dishes', function (Blueprint $table) {
            $table->string('name_ur')->nullable();
            $table->text('description_ur')->nullable();
        });
        Schema::table('ingredients', fn (Blueprint $table) => $table->string('name_ur')->nullable());
        Schema::table('dish_ingredient', fn (Blueprint $table) => $table->string('quantity_ur')->nullable());
        Schema::table('steps', fn (Blueprint $table) => $table->text('text_ur')->nullable());

        app(UrduTexts::class)->fill();
    }

    public function down(): void
    {
        Schema::table('categories', fn (Blueprint $table) => $table->dropColumn('name_ur'));
        Schema::table('dishes', fn (Blueprint $table) => $table->dropColumn(['name_ur', 'description_ur']));
        Schema::table('ingredients', fn (Blueprint $table) => $table->dropColumn('name_ur'));
        Schema::table('dish_ingredient', fn (Blueprint $table) => $table->dropColumn('quantity_ur'));
        Schema::table('steps', fn (Blueprint $table) => $table->dropColumn('text_ur'));
    }
};
