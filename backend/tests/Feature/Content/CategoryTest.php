<?php

namespace Tests\Feature\Content;

use App\Models\Category;
use App\Models\Dish;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Concerns\BuildsDishes;
use Tests\TestCase;

class CategoryTest extends TestCase
{
    use BuildsDishes, RefreshDatabase;

    public function test_categories_return_published_counts_in_order(): void
    {
        $lunch = Category::factory()->create(['slug' => 'lunch', 'name_en' => 'Lunch', 'sort_order' => 2]);
        $breakfast = Category::factory()->create(['slug' => 'breakfast', 'name_en' => 'Breakfast', 'sort_order' => 1]);

        $this->makeDish(categories: [$breakfast]);
        $this->makeDish(categories: [$breakfast, $lunch]);
        $this->makeDish(categories: [$breakfast], attributes: ['is_published' => false]);

        $this->getJson('/api/v1/categories')
            ->assertOk()
            ->assertJsonPath('data.0.slug', 'breakfast')
            ->assertJsonPath('data.0.name', 'Breakfast')
            ->assertJsonPath('data.0.dish_count', 2)
            ->assertJsonPath('data.1.slug', 'lunch')
            ->assertJsonPath('data.1.dish_count', 1);
    }

    public function test_category_cache_is_cleared_when_records_change(): void
    {
        $breakfast = Category::factory()->create(['name_en' => 'Breakfast']);
        $this->makeDish(categories: [$breakfast]);

        $this->getJson('/api/v1/categories')->assertJsonPath('data.0.dish_count', 1);

        $breakfast->update(['name_en' => 'Morning']);
        $this->getJson('/api/v1/categories')->assertJsonPath('data.0.name', 'Morning');

        // Unpublishing a dish changes the count.
        Dish::first()->update(['is_published' => false]);
        $this->getJson('/api/v1/categories')->assertJsonPath('data.0.dish_count', 0);
    }

    public function test_category_dishes_are_paginated_and_published_only(): void
    {
        $category = Category::factory()->create(['slug' => 'snacks']);
        for ($i = 0; $i < 17; $i++) {
            $this->makeDish(categories: [$category]);
        }
        $this->makeDish(categories: [$category], attributes: ['is_published' => false]);

        $this->getJson('/api/v1/categories/snacks/dishes')
            ->assertOk()
            ->assertJsonCount(15, 'data')
            ->assertJsonPath('meta.total', 17)
            ->assertJsonPath('meta.last_page', 2)
            ->assertJsonStructure(['data' => [['id', 'slug', 'name', 'image_url', 'total_time', 'difficulty', 'spice_level', 'is_vegetarian', 'is_favorite']]]);

        $this->getJson('/api/v1/categories/snacks/dishes?page=2')->assertJsonCount(2, 'data');
    }

    public function test_unknown_category_returns_json_404(): void
    {
        $this->getJson('/api/v1/categories/nope/dishes')->assertNotFound()->assertJsonPath('success', false);
    }

    public function test_category_dishes_can_be_filtered(): void
    {
        $category = Category::factory()->create(['slug' => 'lunch']);
        $vegQuick = $this->makeDish(categories: [$category], attributes: ['is_vegetarian' => true, 'prep_time' => 10, 'cook_time' => 15]);
        $this->makeDish(categories: [$category], attributes: ['is_vegetarian' => true, 'prep_time' => 30, 'cook_time' => 30]);
        $this->makeDish(categories: [$category], attributes: ['is_vegetarian' => false, 'prep_time' => 5, 'cook_time' => 5]);

        $this->getJson('/api/v1/categories/lunch/dishes?vegetarian=1')->assertJsonPath('meta.total', 2);
        $this->getJson('/api/v1/categories/lunch/dishes?max_time=30')->assertJsonPath('meta.total', 2);
        $this->getJson('/api/v1/categories/lunch/dishes?vegetarian=1&max_time=30')
            ->assertJsonPath('meta.total', 1)
            ->assertJsonPath('data.0.id', $vegQuick->id);
        $this->getJson('/api/v1/categories/lunch/dishes?max_time=abc')->assertUnprocessable();
    }
}
