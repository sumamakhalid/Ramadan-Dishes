<?php

namespace Database\Factories;

use App\Models\Dish;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/** @extends Factory<Dish> */
class DishFactory extends Factory
{
    public function definition(): array
    {
        $name = fake()->unique()->words(3, true);

        return [
            'slug' => Str::slug($name),
            'name_en' => Str::title($name),
            'description_en' => fake()->sentence(),
            'prep_time' => fake()->numberBetween(5, 30),
            'cook_time' => fake()->numberBetween(5, 60),
            'servings' => fake()->numberBetween(1, 6),
            'difficulty' => fake()->randomElement(Dish::DIFFICULTIES),
            'spice_level' => fake()->numberBetween(0, 3),
            'is_vegetarian' => false,
            'is_published' => true,
            'is_approved' => true,
            'view_count' => 0,
        ];
    }

    public function unpublished(): static
    {
        return $this->state(['is_published' => false]);
    }

    public function unapproved(): static
    {
        return $this->state(['is_approved' => false]);
    }

    public function vegetarian(): static
    {
        return $this->state(['is_vegetarian' => true]);
    }
}
