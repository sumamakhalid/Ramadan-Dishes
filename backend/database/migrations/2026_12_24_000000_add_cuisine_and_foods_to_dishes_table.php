<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/** Lets the app suggest dishes by country and food type. */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('dishes', function (Blueprint $table) {
            $table->string('cuisine', 30)->default('pakistani');
            $table->json('foods')->nullable();
        });

        foreach (require database_path('seeders/data/dish_labels.php') as $slug => $labels) {
            DB::table('dishes')->where('slug', $slug)->update([
                'cuisine' => $labels['cuisine'] ?? 'pakistani',
                'foods' => json_encode($labels['foods'] ?? []),
            ]);
        }
    }

    public function down(): void
    {
        Schema::table('dishes', fn (Blueprint $table) => $table->dropColumn(['cuisine', 'foods']));
    }
};
