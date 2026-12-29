<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('ingredients', function (Blueprint $table) {
            $table->id();
            $table->string('slug')->unique();
            $table->string('name_en');
            $table->string('name_ur');
            $table->enum('group', ['basics', 'protein', 'vegetables', 'grains_dairy', 'spices', 'other'])->index();
            // An emoji or short icon key the app can render without network access.
            $table->string('icon')->nullable();
            // Shown in the quick-pick grid of the ingredient finder.
            $table->boolean('is_common')->default(false);
            // Pantry staples (salt, water, oil, common spices) are assumed to be in every kitchen,
            // so they never block an ingredient match.
            $table->boolean('is_pantry_staple')->default(false);
            $table->timestamps();
        });

        Schema::create('dish_ingredient', function (Blueprint $table) {
            $table->id();
            $table->foreignId('dish_id')->constrained()->cascadeOnDelete();
            $table->foreignId('ingredient_id')->constrained()->cascadeOnDelete();
            $table->string('quantity_en')->nullable();
            $table->string('quantity_ur')->nullable();
            $table->boolean('is_optional')->default(false);
            $table->unsignedSmallInteger('sort_order')->default(0);

            $table->unique(['dish_id', 'ingredient_id']);
            $table->index(['ingredient_id', 'is_optional']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('dish_ingredient');
        Schema::dropIfExists('ingredients');
    }
};
