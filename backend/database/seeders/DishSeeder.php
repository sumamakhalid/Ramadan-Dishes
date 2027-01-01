<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Dish;
use App\Models\Ingredient;
use App\Services\DishImageService;
use Illuminate\Database\Seeder;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\DB;
use RuntimeException;

class DishSeeder extends Seeder
{
    private const CATEGORY_FILES = ['ramadan'];

    /** @param  list<string>|null  $only  slugs to seed; null seeds every dish */
    public function run(DishImageService $images, ?array $only = null): void
    {
        $categoryIds = Category::pluck('id', 'slug');
        $ingredientIds = Ingredient::pluck('id', 'slug');
        $labels = require __DIR__.'/data/dish_labels.php';
        $colors = collect(require __DIR__.'/data/categories.php')->map(fn ($c) => $c[1]);

        foreach (self::CATEGORY_FILES as $file) {
            foreach (require __DIR__."/data/dishes/{$file}.php" as $data) {
                if ($only !== null && ! in_array($data['slug'], $only, true)) {
                    continue;
                }

                $data += ($labels[$data['slug']] ?? []) + ['cuisine' => 'pakistani', 'foods' => []];
                DB::transaction(fn () => $this->seedDish($data, $categoryIds->all(), $ingredientIds->all(), $images, $colors[$data['categories'][0]]));
            }
        }
    }

    /** @return list<string> in the order the dishes were added to the files */
    public static function slugs(): array
    {
        return array_merge(...array_map(
            fn (string $file) => array_column(require __DIR__."/data/dishes/{$file}.php", 'slug'),
            self::CATEGORY_FILES,
        ));
    }

    private function seedDish(array $data, array $categoryIds, array $ingredientIds, DishImageService $images, string $color): void
    {
        $dish = Dish::firstOrNew(['slug' => $data['slug']]);
        $attributes = Arr::except($data, ['slug', 'categories', 'ingredients', 'steps', 'draft']);

        // Draft dishes are created unpublished, for an admin to review and publish.
        // Re-seeding never changes their published state, so an approved draft stays live.
        if (! ($data['draft'] ?? false)) {
            $attributes['is_published'] = true;
        } elseif (! $dish->exists) {
            $attributes['is_published'] = false;
        }

        $dish->fill($attributes)->save();

        $dish->categories()->sync(array_map(
            fn (string $slug) => $categoryIds[$slug] ?? throw new RuntimeException("Unknown category [{$slug}] in dish [{$data['slug']}]"),
            $data['categories'],
        ));

        $pivot = [];
        foreach ($data['ingredients'] as $index => $row) {
            [$slug, $quantityEn] = $row;
            $id = $ingredientIds[$slug] ?? throw new RuntimeException("Unknown ingredient [{$slug}] in dish [{$data['slug']}]");

            $pivot[$id] = [
                'quantity_en' => $quantityEn,
                'is_optional' => $row[2] ?? false,
                'quantity_ur' => $row[3] ?? null,
                'sort_order' => $index + 1,
            ];
        }
        $dish->ingredients()->sync($pivot);

        $dish->steps()->delete();
        foreach ($data['steps'] as $index => [$textEn, $textUr]) {
            $dish->steps()->create([
                'step_number' => $index + 1,
                'text_en' => $textEn,
                'text_ur' => $textUr,
            ]);
        }

        // A photo chosen in the admin panel stays.
        $photo = __DIR__."/data/photos/{$dish->slug}.jpg";
        if (! $dish->image && is_file($photo)) {
            $dish->update(['image' => $images->storeFile($photo, $dish->slug)]);
        }

        if (config('ramadandishes.seed_placeholder_images') && ! $dish->image) {
            $dish->update(['image' => $images->storePlaceholder($dish->slug, $color)]);
        }
    }
}
