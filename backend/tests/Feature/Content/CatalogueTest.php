<?php

namespace Tests\Feature\Content;

use App\Models\Category;
use App\Models\Dish;
use App\Models\Ingredient;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\Concerns\BuildsDishes;
use Tests\TestCase;

class CatalogueTest extends TestCase
{
    use BuildsDishes, RefreshDatabase;

    public function test_lists_published_dishes_with_labels_most_viewed_first(): void
    {
        $lunch = Category::factory()->create(['slug' => 'lunch']);
        $this->makeDish([Ingredient::factory()->create()], [$lunch], ['slug' => 'pasta', 'view_count' => 1, 'cuisine' => 'italian', 'foods' => ['pasta']]);
        Dish::factory()->create(['slug' => 'nihari', 'view_count' => 9]);
        Dish::factory()->unpublished()->create();

        $this->getJson('/api/v1/dishes/catalogue')
            ->assertOk()
            ->assertJsonCount(2, 'data')
            ->assertJsonPath('data.0.slug', 'nihari')
            ->assertJsonPath('data.0.cuisine', 'pakistani')
            ->assertJsonPath('data.0.foods', [])
            ->assertJsonPath('data.1.cuisine', 'italian')
            ->assertJsonPath('data.1.foods', ['pasta'])
            ->assertJsonPath('data.1.categories', ['lunch']);
    }

    public function test_query_count_does_not_grow_with_dishes(): void
    {
        $lunch = Category::factory()->create();
        Dish::factory()->count(5)->create()->each(fn (Dish $dish) => $dish->categories()->attach($lunch));

        DB::enableQueryLog();
        $this->getJson('/api/v1/dishes/catalogue')->assertOk();

        $this->assertLessThanOrEqual(2, count(DB::getQueryLog()));
    }

    public function test_every_shipped_recipe_is_complete(): void
    {
        $recipes = require database_path('seeders/data/dishes/ramadan.php');
        $this->assertIsArray($recipes);
        $this->assertSame(array_unique(array_column($recipes, 'slug')), array_column($recipes, 'slug'));

        foreach ($recipes as $dish) {
            foreach (['name_en', 'name_ur', 'description_en', 'description_ur', 'source_name', 'source_url', 'ingredients', 'steps'] as $key) {
                $this->assertNotEmpty($dish[$key] ?? null, "{$dish['slug']} has no {$key}");
            }
            $this->assertTrue($dish['draft'], "{$dish['slug']} must wait for approval");
            $this->assertTrue($dish['is_sehri'] || $dish['is_iftar'], $dish['slug']);
            $this->assertSame($dish['is_iftar'], isset(Dish::IFTAR_TYPES[$dish['iftar_type'] ?? '']), $dish['slug']);
            $this->assertEmpty(array_diff($dish['foods'], array_keys(Dish::FOODS)), $dish['slug']);
            foreach ($dish['ingredients'] as $row) {
                $this->assertNotEmpty($row[3] ?? null, "{$dish['slug']}: {$row[0]} has no Urdu quantity");
            }
            foreach ($dish['steps'] as $step) {
                $this->assertCount(2, array_filter($step), "{$dish['slug']} has a step without Urdu");
            }
        }
    }
}
