<?php

namespace Database\Factories;

use App\Models\Ingredient;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/** @extends Factory<Ingredient> */
class IngredientFactory extends Factory
{
    public function definition(): array
    {
        $name = fake()->unique()->word().' '.fake()->unique()->numberBetween(1, 99999);

        return [
            'slug' => Str::slug($name),
            'name_en' => Str::title($name),
            'group' => fake()->randomElement(Ingredient::GROUPS),
            'is_common' => false,
            'is_pantry_staple' => false,
        ];
    }

    public function pantryStaple(): static
    {
        return $this->state(['is_pantry_staple' => true, 'group' => 'basics']);
    }
}
