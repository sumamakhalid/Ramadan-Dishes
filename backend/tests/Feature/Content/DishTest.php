<?php

namespace Tests\Feature\Content;

use App\Models\Category;
use App\Models\Dish;
use App\Models\Ingredient;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Concerns\BuildsDishes;
use Tests\TestCase;

class DishTest extends TestCase
{
    use BuildsDishes, RefreshDatabase;

    private function biryani(): Dish
    {
        $lunch = Category::factory()->create(['slug' => 'lunch', 'name_en' => 'Lunch']);
        $rice = Ingredient::factory()->create(['slug' => 'rice', 'name_en' => 'Rice']);
        $saffron = Ingredient::factory()->create(['slug' => 'saffron', 'name_en' => 'Saffron']);

        $dish = $this->makeDish([$rice, [$saffron, true]], [$lunch], [
            'slug' => 'chicken-biryani', 'name_en' => 'Chicken Biryani',
            'image' => 'dishes/chicken-biryani.jpg', 'view_count' => 5,
        ]);
        $dish->steps()->createMany([
            ['step_number' => 2, 'text_en' => 'Layer the rice.'],
            ['step_number' => 1, 'text_en' => 'Soak the rice.'],
        ]);

        return $dish;
    }

    public function test_detail_returns_full_recipe_and_increments_views(): void
    {
        $dish = $this->biryani();

        $this->getJson('/api/v1/dishes/chicken-biryani')
            ->assertOk()
            ->assertJsonPath('data.name', 'Chicken Biryani')
            ->assertJsonPath('data.image_url', url('/storage/dishes/chicken-biryani.jpg'))
            ->assertJsonPath('data.thumbnail_url', url('/storage/dishes/thumbs/chicken-biryani.jpg'))
            ->assertJsonPath('data.categories.0.slug', 'lunch')
            ->assertJsonPath('data.ingredients.0.slug', 'rice')
            ->assertJsonPath('data.ingredients.0.quantity', '1 cup')
            ->assertJsonPath('data.ingredients.0.is_optional', false)
            ->assertJsonPath('data.ingredients.1.is_optional', true)
            ->assertJsonPath('data.steps.0.step_number', 1)
            ->assertJsonPath('data.steps.0.text', 'Soak the rice.')
            ->assertJsonPath('data.view_count', 6)
            ->assertJsonPath('data.is_favorite', false);

        $this->assertSame(6, $dish->fresh()->view_count);
    }

    public function test_is_favorite_for_guest_and_logged_in_user(): void
    {
        $dish = $this->biryani();
        $user = User::factory()->create();
        $other = User::factory()->create();
        $user->favoriteDishes()->attach($dish);

        $this->getJson('/api/v1/dishes/chicken-biryani')->assertJsonPath('data.is_favorite', false);

        $this->withToken($user->createToken('t')->plainTextToken)
            ->getJson('/api/v1/dishes/chicken-biryani')->assertJsonPath('data.is_favorite', true);

        $this->app['auth']->forgetGuards();
        $this->withToken($other->createToken('t')->plainTextToken)
            ->getJson('/api/v1/dishes/chicken-biryani')->assertJsonPath('data.is_favorite', false);
    }

    public function test_invalid_token_on_public_route_is_treated_as_guest(): void
    {
        $this->biryani();

        $this->withToken('garbage')->getJson('/api/v1/dishes/chicken-biryani')
            ->assertOk()
            ->assertJsonPath('data.is_favorite', false);
    }

    public function test_unpublished_dish_is_not_found(): void
    {
        $this->makeDish(attributes: ['slug' => 'secret', 'is_published' => false]);

        $this->getJson('/api/v1/dishes/secret')->assertNotFound();
    }

    public function test_popular_returns_top_ten_by_views(): void
    {
        foreach (range(1, 12) as $views) {
            $this->makeDish(attributes: ['view_count' => $views * 10, 'slug' => "dish-{$views}"]);
        }
        $this->makeDish(attributes: ['view_count' => 9999, 'is_published' => false]);

        $this->getJson('/api/v1/dishes/popular')
            ->assertOk()
            ->assertJsonCount(10, 'data')
            ->assertJsonPath('data.0.slug', 'dish-12')
            ->assertJsonPath('data.9.slug', 'dish-3');
    }

    public function test_search_matches_dish_names(): void
    {
        $this->makeDish(attributes: ['slug' => 'aloo-gosht', 'name_en' => 'Aloo Gosht']);
        $this->makeDish(attributes: ['slug' => 'kheer', 'name_en' => 'Kheer']);

        $this->getJson('/api/v1/dishes/search?q=aloo')
            ->assertOk()->assertJsonCount(1, 'data')->assertJsonPath('data.0.slug', 'aloo-gosht');
    }

    public function test_search_requires_two_characters(): void
    {
        $this->getJson('/api/v1/dishes/search?q=a')
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['q'], 'data.errors');
    }
}
