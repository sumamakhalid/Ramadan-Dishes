<?php

namespace Tests\Feature\Content;

use App\Models\Category;
use App\Models\RecentlyShown;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Concerns\BuildsDishes;
use Tests\TestCase;

class RandomDishTest extends TestCase
{
    use BuildsDishes, RefreshDatabase;

    public function test_returns_a_published_dish_with_full_detail(): void
    {
        $dish = $this->makeDish();
        $this->makeDish(attributes: ['is_published' => false]);

        foreach (range(1, 5) as $_) {
            $this->getJson('/api/v1/dishes/random')
                ->assertOk()
                ->assertJsonPath('data.id', $dish->id)
                ->assertJsonStructure(['data' => ['ingredients', 'steps', 'categories', 'is_favorite']]);
        }
    }

    public function test_logged_in_user_does_not_see_last_ten_dishes_again(): void
    {
        $user = User::factory()->create();
        $dishes = collect(range(1, 11))->map(fn () => $this->makeDish());
        $token = $user->createToken('t')->plainTextToken;

        $seen = [];
        foreach (range(1, 11) as $_) {
            $seen[] = $this->withToken($token)->getJson('/api/v1/dishes/random')->assertOk()->json('data.id');
        }

        // 11 dishes, each excluded for the next 10 picks → all different.
        $this->assertCount(11, array_unique($seen));
        $this->assertEqualsCanonicalizing($dishes->pluck('id')->all(), $seen);
        $this->assertSame(11, RecentlyShown::where('user_id', $user->id)->count());
    }

    public function test_recently_shown_history_is_capped_at_twenty(): void
    {
        $user = User::factory()->create();
        $this->makeDish();
        $token = $user->createToken('t')->plainTextToken;

        foreach (range(1, 25) as $_) {
            $this->withToken($token)->getJson('/api/v1/dishes/random')->assertOk();
        }

        $this->assertSame(20, RecentlyShown::where('user_id', $user->id)->count());
    }

    public function test_guest_exclude_param_is_respected(): void
    {
        $a = $this->makeDish();
        $b = $this->makeDish();
        $c = $this->makeDish();

        foreach (range(1, 10) as $_) {
            $this->getJson("/api/v1/dishes/random?exclude={$a->id},{$b->id}")
                ->assertOk()
                ->assertJsonPath('data.id', $c->id);
        }

        $this->assertSame(0, RecentlyShown::count());
    }

    public function test_exclude_param_must_be_a_list_of_ids(): void
    {
        $this->getJson('/api/v1/dishes/random?exclude=1,abc')
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['exclude'], 'data.errors');
    }

    public function test_filters_by_category_vegetarian_and_max_time(): void
    {
        $sweet = Category::factory()->create(['slug' => 'sweet-dish']);
        $snacks = Category::factory()->create(['slug' => 'snacks']);

        $match = $this->makeDish(categories: [$sweet], attributes: ['is_vegetarian' => true, 'prep_time' => 10, 'cook_time' => 15]);
        $this->makeDish(categories: [$snacks], attributes: ['is_vegetarian' => true, 'prep_time' => 5, 'cook_time' => 5]);
        $this->makeDish(categories: [$sweet], attributes: ['is_vegetarian' => false, 'prep_time' => 5, 'cook_time' => 5]);
        $this->makeDish(categories: [$sweet], attributes: ['is_vegetarian' => true, 'prep_time' => 20, 'cook_time' => 20]);

        foreach (range(1, 10) as $_) {
            $this->getJson('/api/v1/dishes/random?category=sweet-dish&vegetarian=1&max_time=25')
                ->assertOk()
                ->assertJsonPath('data.id', $match->id);
        }
    }

    public function test_falls_back_to_repeats_when_everything_is_excluded(): void
    {
        $only = $this->makeDish();

        // Guest has seen the only dish.
        $this->getJson("/api/v1/dishes/random?exclude={$only->id}")->assertOk()->assertJsonPath('data.id', $only->id);

        // Logged-in user has seen it too.
        $user = User::factory()->create();
        RecentlyShown::create(['user_id' => $user->id, 'dish_id' => $only->id, 'shown_at' => now()]);
        $this->withToken($user->createToken('t')->plainTextToken)
            ->getJson('/api/v1/dishes/random')->assertOk()->assertJsonPath('data.id', $only->id);
    }

    public function test_returns_404_when_no_dish_matches_filters(): void
    {
        $this->makeDish(attributes: ['is_vegetarian' => false]);

        $this->getJson('/api/v1/dishes/random?vegetarian=1')
            ->assertNotFound()
            ->assertJsonPath('success', false)
            ->assertJsonPath('message', __('api.content.no_random_dish'));
    }

    public function test_unknown_category_is_a_validation_error(): void
    {
        $this->getJson('/api/v1/dishes/random?category=nope')->assertUnprocessable();
    }
}
