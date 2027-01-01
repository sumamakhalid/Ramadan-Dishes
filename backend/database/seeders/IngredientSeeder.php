<?php

namespace Database\Seeders;

use App\Models\Ingredient;
use Illuminate\Database\Seeder;

class IngredientSeeder extends Seeder
{
    /** @param  bool  $onlyMissing  leave ingredients that already exist as they are */
    public function run(bool $onlyMissing = false): void
    {
        $save = $onlyMissing ? 'firstOrCreate' : 'updateOrCreate';

        foreach (require __DIR__.'/data/ingredients.php' as [$slug, $nameEn, $group, $icon, $isCommon, $isStaple]) {
            Ingredient::{$save}(['slug' => $slug], [
                'name_en' => $nameEn,
                'group' => $group,
                'icon' => $icon,
                'is_common' => $isCommon,
                'is_pantry_staple' => $isStaple,
            ]);
        }
    }
}
