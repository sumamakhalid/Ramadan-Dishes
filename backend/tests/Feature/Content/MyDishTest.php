<?php

namespace Tests\Feature\Content;

use App\Models\Dish;
use App\Models\Ingredient;
use App\Models\User;
use App\Services\AiDishes\SaveToken;
use App\Services\Assistant\AssistantRecipe;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class MyDishTest extends TestCase
{
    use RefreshDatabase;

    private User $user;

    private AssistantRecipe $recipe;

    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake('public');
        config(['services.cloudflare.account_id' => 'acc', 'services.cloudflare.token' => 'cf-key']);

        $canvas = imagecreatetruecolor(1200, 800);
        ob_start();
        imagejpeg($canvas);
        Http::fake(['api.cloudflare.com/*' => Http::response(['result' => ['image' => base64_encode(ob_get_clean())]])]);

        $this->user = User::factory()->create();
        $this->recipe = AssistantRecipe::from([
            'name' => 'Potato Bake', 'servings' => 2, 'minutes' => 40,
            'ingredients' => [['name' => 'Potatoes, sliced', 'amount' => '3'], ['name' => "Grandma's secret mix", 'amount' => '1 tsp']],
            'steps' => ['Mix.', 'Bake.'],
        ]);
    }

    private function save(?string $token = null, ?User $user = null)
    {
        return $this->actingAs($user ?? $this->user, 'sanctum')
            ->postJson('/api/v1/my-dishes', ['save_token' => $token ?? SaveToken::for($this->recipe, $this->user)]);
    }

    public function test_a_saved_recipe_opens_like_any_dish_and_is_in_the_persons_lists(): void
    {
        $potato = Ingredient::factory()->create(['slug' => 'potato', 'name_en' => 'Potato']);

        $slug = $this->save()->assertOk()->assertJsonPath('data.name', 'Potato Bake')->assertJsonPath('data.cuisine', null)->json('data.slug');

        $this->getJson("/api/v1/dishes/{$slug}")->assertOk()
            ->assertJsonPath('data.is_mine', true)->assertJsonPath('data.is_ai', true)->assertJsonPath('data.is_favorite', true)
            ->assertJsonPath('data.total_time', 40)
            ->assertJsonPath('data.ingredients.0.id', $potato->id)->assertJsonPath('data.ingredients.0.quantity', '3, sliced')
            ->assertJsonPath('data.steps.1.text', 'Bake.');
        $this->getJson('/api/v1/my-dishes')->assertOk()->assertJsonCount(1, 'data')->assertJsonPath('data.0.slug', $slug);
        $this->getJson('/api/v1/favorites')->assertOk()->assertJsonCount(1, 'data');
        Storage::disk('public')->assertExists(Dish::sole()->image);
        Http::assertSent(fn (Request $r) => str_contains($r->body(), 'Potato Bake, a dish. Made with Potatoes'));
    }

    public function test_nobody_else_sees_the_recipe_or_its_ingredients(): void
    {
        $id = $this->save()->json('data.id');
        $dish = Dish::sole();
        // Even if it were published by mistake.
        $dish->update(['is_published' => true]);

        $check = function () use ($dish) {
            $this->getJson("/api/v1/dishes/{$dish->slug}")->assertNotFound();
            foreach (['dishes/popular', 'dishes/catalogue', 'dishes/search?q=potato', 'ingredients'] as $url) {
                $this->getJson("/api/v1/{$url}")->assertOk()->assertJsonCount(0, 'data');
            }
            $this->getJson('/api/v1/dishes/random')->assertNotFound();
        };

        $this->app['auth']->forgetGuards();
        $check();

        $this->actingAs(User::factory()->create(), 'sanctum');
        $check();
        $this->getJson('/api/v1/my-dishes')->assertOk()->assertJsonCount(0, 'data');
        $this->postJson("/api/v1/favorites/{$id}")->assertNotFound();
        $this->deleteJson("/api/v1/my-dishes/{$id}")->assertNotFound();
        $this->assertModelExists($dish);
    }

    public function test_only_recipes_the_ai_wrote_for_this_person_can_be_saved(): void
    {
        $this->save('made up')->assertUnprocessable();
        $this->save(SaveToken::for($this->recipe, $this->user), User::factory()->create())->assertUnprocessable();
        $this->assertSame(0, Dish::count());

        $this->app['auth']->forgetGuards();
        $this->postJson('/api/v1/my-dishes', ['save_token' => 'x'])->assertUnauthorized();
    }

    public function test_saving_twice_gives_one_dish(): void
    {
        $token = SaveToken::for($this->recipe, $this->user);

        $this->assertSame($this->save($token)->json('data.id'), $this->save($token)->assertOk()->json('data.id'));
        Http::assertSentCount(1);
    }

    public function test_without_allowance_it_is_saved_without_a_picture(): void
    {
        config(['ramadandishes.ai_dishes.daily_per_person' => 1]);
        $this->save()->assertOk();

        $this->save()->assertOk()->assertJsonPath('data.image_url', null);
        $this->assertSame(2, Dish::count());
        Http::assertSentCount(1);
    }

    public function test_deleting_removes_the_picture_and_the_private_ingredients(): void
    {
        $id = $this->save()->json('data.id');
        $image = Dish::sole()->image;

        $this->deleteJson("/api/v1/my-dishes/{$id}")->assertOk();

        $this->assertSame(0, Dish::count());
        $this->assertSame(0, Ingredient::count());
        Storage::disk('public')->assertMissing($image);
    }

    public function test_deleting_the_account_deletes_saved_recipes(): void
    {
        $this->save()->assertOk();
        $image = Dish::sole()->image;

        $this->deleteJson('/api/v1/me')->assertOk();

        $this->assertSame([0, 0], [Dish::count(), Ingredient::count()]);
        Storage::disk('public')->assertMissing($image);
    }
}
