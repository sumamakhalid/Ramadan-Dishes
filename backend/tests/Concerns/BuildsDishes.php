<?php

namespace Tests\Concerns;

use App\Models\Category;
use App\Models\Dish;
use App\Models\Ingredient;

trait BuildsDishes
{
    /**
     * Create a published dish with the given ingredients.
     *
     * @param  array<int, Ingredient|array{0: Ingredient, 1: bool}>  $ingredients  ingredient or [ingredient, is_optional]
     * @param  Category[]  $categories
     */
    protected function makeDish(array $ingredients = [], array $categories = [], array $attributes = []): Dish
    {
        $dish = Dish::factory()->create($attributes);

        $pivot = [];
        foreach (array_values($ingredients) as $i => $entry) {
            [$ingredient, $optional] = is_array($entry) ? $entry : [$entry, false];
            $pivot[$ingredient->id] = [
                'quantity_en' => '1 cup',
                'is_optional' => $optional,
                'sort_order' => $i + 1,
            ];
        }
        $dish->ingredients()->sync($pivot);
        $dish->categories()->sync(collect($categories)->pluck('id'));

        return $dish;
    }
}
