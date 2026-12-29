<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('dishes', function (Blueprint $table) {
            $table->id();
            $table->string('slug')->unique();
            $table->string('name_en');
            $table->string('name_ur');
            $table->text('description_en')->nullable();
            $table->text('description_ur')->nullable();
            // Relative path on the public disk; thumbnail/large variants are derived from it.
            $table->string('image')->nullable();
            $table->unsignedSmallInteger('prep_time')->default(0)->comment('minutes');
            $table->unsignedSmallInteger('cook_time')->default(0)->comment('minutes');
            $table->unsignedTinyInteger('servings')->default(2);
            $table->enum('difficulty', ['easy', 'medium', 'hard'])->default('easy');
            $table->unsignedTinyInteger('spice_level')->default(1)->comment('0-3');
            $table->boolean('is_vegetarian')->default(false);
            $table->boolean('is_published')->default(true);
            $table->unsignedInteger('view_count')->default(0);
            $table->timestamps();

            $table->index(['is_published', 'view_count']);
            $table->index('name_en');
            $table->index('name_ur');
        });

        Schema::create('category_dish', function (Blueprint $table) {
            $table->foreignId('category_id')->constrained()->cascadeOnDelete();
            $table->foreignId('dish_id')->constrained()->cascadeOnDelete();
            $table->primary(['category_id', 'dish_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('category_dish');
        Schema::dropIfExists('dishes');
    }
};
