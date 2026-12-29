<?php

namespace Tests\Feature\Database\Seeders;

use App\Models\Category;
use App\Models\Dish;
use App\Models\Ingredient;
use App\Services\DishImageService;
use Database\Seeders\DatabaseSeeder;
use Database\Seeders\DishSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use ReflectionMethod;
use Tests\TestCase;

class DishSeederTest extends TestCase
{
    use RefreshDatabase;

    private const RECIPE = [
        'slug' => 'test-dish', 'name_en' => 'Test dish', 'name_ur' => 'ٹیسٹ ڈش',
        'categories' => ['snacks'], 'is_sehri' => false, 'is_iftar' => true, 'iftar_type' => 'snack',
        'prep_time' => 5, 'cook_time' => 10, 'servings' => 4, 'draft' => true,
        'ingredients' => [['potato', '4 medium', false, '4 درمیانے'], ['salt', 'to taste', true, 'حسبِ ذائقہ']],
        'steps' => [['Boil.', 'ابالیں۔'], ['Fry.', 'تلیں۔']],
    ];

    protected function setUp(): void
    {
        parent::setUp();

        config(['ramadandishes.seed_placeholder_images' => false, 'ramadandishes.admin.password' => 'secret-for-tests']);
        $this->seed(DatabaseSeeder::class);
    }

    public function test_every_shipped_recipe_waits_for_approval(): void
    {
        $this->assertSame(count(require database_path('seeders/data/dishes/ramadan.php')), Dish::count());
        $this->assertSame(0, Dish::where('is_published', true)->orWhere('is_approved', true)->count());
    }

    public function test_a_recipe_is_saved_with_its_urdu_and_as_a_draft(): void
    {
        $dish = $this->seedRecipe();

        $this->assertFalse($dish->is_published);
        $this->assertFalse($dish->is_approved);
        $this->assertSame(['iftar'], $dish->meals());
        $this->assertSame('ٹیسٹ ڈش', $dish->name_ur);
        $this->assertSame(['4 درمیانے', 'حسبِ ذائقہ'], $dish->dishIngredients->pluck('quantity_ur')->all());
        $this->assertSame(['ابالیں۔', 'تلیں۔'], $dish->steps->pluck('text_ur')->all());
    }

    public function test_reseeding_keeps_approval_and_makes_no_duplicates(): void
    {
        $this->seedRecipe()->update(['is_published' => true, 'is_approved' => true]);
        $count = Dish::count();

        $dish = $this->seedRecipe();

        $this->assertSame($count, Dish::count());
        $this->assertTrue($dish->is_published);
        $this->assertTrue($dish->is_approved);
        $this->assertCount(2, $dish->steps);
    }

    private function seedRecipe(): Dish
    {
        (new ReflectionMethod(DishSeeder::class, 'seedDish'))->invoke(
            new DishSeeder,
            self::RECIPE,
            Category::pluck('id', 'slug')->all(),
            Ingredient::pluck('id', 'slug')->all(),
            app(DishImageService::class),
            '#000000',
        );

        return Dish::where('slug', 'test-dish')->firstOrFail();
    }
}
