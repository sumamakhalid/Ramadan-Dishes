<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/** The app is English only: remove the Urdu content and the per-user language. */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('categories', fn (Blueprint $table) => $table->dropColumn('name_ur'));

        Schema::table('dishes', function (Blueprint $table) {
            $table->dropIndex(['name_ur']);
            $table->dropColumn(['name_ur', 'description_ur']);
        });

        Schema::table('ingredients', fn (Blueprint $table) => $table->dropColumn('name_ur'));
        Schema::table('dish_ingredient', fn (Blueprint $table) => $table->dropColumn('quantity_ur'));
        Schema::table('steps', fn (Blueprint $table) => $table->dropColumn('text_ur'));
        Schema::table('users', fn (Blueprint $table) => $table->dropColumn('preferred_language'));
    }

    /** Restores the columns, not the deleted Urdu text. */
    public function down(): void
    {
        Schema::table('categories', fn (Blueprint $table) => $table->string('name_ur')->default(''));

        Schema::table('dishes', function (Blueprint $table) {
            $table->string('name_ur')->default('')->index();
            $table->text('description_ur')->nullable();
        });

        Schema::table('ingredients', fn (Blueprint $table) => $table->string('name_ur')->default(''));
        Schema::table('dish_ingredient', fn (Blueprint $table) => $table->string('quantity_ur')->nullable());
        Schema::table('steps', fn (Blueprint $table) => $table->text('text_ur')->default(''));
        Schema::table('users', fn (Blueprint $table) => $table->string('preferred_language')->default('en'));
    }
};
