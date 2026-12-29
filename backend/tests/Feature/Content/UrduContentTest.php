<?php

namespace Tests\Feature\Content;

use App\Models\Category;
use App\Models\Ingredient;
use App\Services\Content\UrduTexts;
use Database\Seeders\CategorySeeder;
use Database\Seeders\IngredientSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Concerns\BuildsDishes;
use Tests\TestCase;

class UrduContentTest extends TestCase
{
    use BuildsDishes, RefreshDatabase;

    public function test_content_follows_the_language_and_falls_back_to_english(): void
    {
        $egg = Ingredient::factory()->create(['slug' => 'egg', 'name_en' => 'Egg', 'name_ur' => 'انڈا', 'group' => 'protein']);
        $dish = $this->makeDish([$egg], attributes: ['slug' => 'omelette', 'name_en' => 'Omelette', 'name_ur' => 'آملیٹ']);
        $dish->steps()->createMany([
            ['step_number' => 1, 'text_en' => 'Whisk.', 'text_ur' => 'پھینٹیں۔'],
            ['step_number' => 2, 'text_en' => 'Cook.'],
        ]);

        // The lists are cached, so ask in both languages.
        foreach (['en' => ['Omelette', 'Egg', 'Whisk.'], 'ur' => ['آملیٹ', 'انڈا', 'پھینٹیں۔']] as $language => [$name, $ingredient, $step]) {
            $this->withHeader('Accept-Language', $language);
            $this->getJson('/api/v1/dishes')->assertJsonPath('data.0.name', $name);
            $this->getJson('/api/v1/ingredients')->assertJsonPath('data.0.ingredients.0.name', $ingredient);
            $this->getJson('/api/v1/dishes/omelette')
                ->assertJsonPath('data.name', $name)
                ->assertJsonPath('data.ingredients.0.name', $ingredient)
                ->assertJsonPath('data.steps.0.text', $step)
                ->assertJsonPath('data.steps.1.text', 'Cook.');
        }
    }

    public function test_search_finds_urdu_names(): void
    {
        $this->makeDish(attributes: ['slug' => 'nihari', 'name_ur' => 'نہاری']);

        $this->getJson('/api/v1/dishes/search?q='.urlencode('نہاری'))->assertJsonPath('data.0.slug', 'nihari');
    }

    public function test_every_category_and_ingredient_has_an_urdu_name(): void
    {
        config(['ramadandishes.seed_placeholder_images' => false]);
        $this->seed([CategorySeeder::class, IngredientSeeder::class]);

        app(UrduTexts::class)->fill();

        $this->assertSame(0, Ingredient::whereNull('name_ur')->count());
        $this->assertSame(0, Category::whereNull('name_ur')->count());
    }

    public function test_filling_keeps_edited_names(): void
    {
        $egg = Ingredient::factory()->create(['slug' => 'egg', 'name_ur' => 'انڈے']);

        app(UrduTexts::class)->fill();

        $this->assertSame('انڈے', $egg->fresh()->name_ur);
    }
}
