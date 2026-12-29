<?php

namespace Database\Seeders;

use App\Models\Ingredient;
use Illuminate\Database\Seeder;

class IngredientSeeder extends Seeder
{
    public function run(): void
    {
        foreach (require __DIR__.'/data/ingredients.php' as [$slug, $nameEn, $group, $icon, $isCommon, $isStaple]) {
            Ingredient::updateOrCreate(['slug' => $slug], [
                'name_en' => $nameEn,
                'group' => $group,
                'icon' => $icon,
                'is_common' => $isCommon,
                'is_pantry_staple' => $isStaple,
            ]);
        }
    }
}
