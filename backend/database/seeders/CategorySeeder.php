<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Services\DishImageService;
use Illuminate\Database\Seeder;

class CategorySeeder extends Seeder
{
    public function run(DishImageService $images): void
    {
        $order = 0;

        foreach (require __DIR__.'/data/categories.php' as $slug => [$nameEn, $color]) {
            $category = Category::updateOrCreate(
                ['slug' => $slug],
                ['name_en' => $nameEn, 'sort_order' => ++$order],
            );

            if (config('ramadandishes.seed_placeholder_images') && ! $category->image) {
                $category->update(['image' => $images->storePlaceholder($slug, $color, 'categories')]);
            }
        }
    }
}
