<?php

namespace Tests\Feature\Content;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Concerns\BuildsDishes;
use Tests\TestCase;

class FavoriteTest extends TestCase
{
    use BuildsDishes, RefreshDatabase;

    public function test_favorites_require_auth(): void
    {
        $dish = $this->makeDish();

        $this->getJson('/api/v1/favorites')->assertUnauthorized();
        $this->getJson('/api/v1/favorites/ids')->assertUnauthorized();
        $this->postJson("/api/v1/favorites/{$dish->id}")->assertUnauthorized();
        $this->deleteJson("/api/v1/favorites/{$dish->id}")->assertUnauthorized();
    }

    public function test_add_is_idempotent(): void
    {
        $user = User::factory()->create();
        $dish = $this->makeDish();

        $this->actingAs($user, 'sanctum')->postJson("/api/v1/favorites/{$dish->id}")
            ->assertOk()->assertJsonPath('data.is_favorite', true);
        $this->actingAs($user, 'sanctum')->postJson("/api/v1/favorites/{$dish->id}")
            ->assertOk()->assertJsonPath('data.is_favorite', true);

        $this->assertDatabaseCount('favorites', 1);
    }

    public function test_remove_is_idempotent(): void
    {
        $user = User::factory()->create();
        $dish = $this->makeDish();
        $user->favoriteDishes()->attach($dish);

        $this->actingAs($user, 'sanctum')->deleteJson("/api/v1/favorites/{$dish->id}")
            ->assertOk()->assertJsonPath('data.is_favorite', false);
        $this->actingAs($user, 'sanctum')->deleteJson("/api/v1/favorites/{$dish->id}")
            ->assertOk();

        $this->assertDatabaseCount('favorites', 0);
    }

    public function test_cannot_favorite_missing_or_unpublished_dish(): void
    {
        $user = User::factory()->create();
        $hidden = $this->makeDish(attributes: ['is_published' => false]);

        $this->actingAs($user, 'sanctum')->postJson('/api/v1/favorites/999999')->assertNotFound();
        $this->actingAs($user, 'sanctum')->postJson("/api/v1/favorites/{$hidden->id}")->assertNotFound();
    }

    public function test_list_returns_only_the_users_favorites_newest_first(): void
    {
        $user = User::factory()->create();
        $other = User::factory()->create();
        [$first, $second, $notMine] = [$this->makeDish(), $this->makeDish(), $this->makeDish()];

        $user->favoriteDishes()->attach($first, ['created_at' => now()->subDay(), 'updated_at' => now()->subDay()]);
        $user->favoriteDishes()->attach($second, ['created_at' => now(), 'updated_at' => now()]);
        $other->favoriteDishes()->attach($notMine);

        $this->actingAs($user, 'sanctum')->getJson('/api/v1/favorites')
            ->assertOk()
            ->assertJsonCount(2, 'data')
            ->assertJsonPath('data.0.id', $second->id)
            ->assertJsonPath('data.0.is_favorite', true)
            ->assertJsonPath('data.1.id', $first->id)
            ->assertJsonPath('meta.total', 2);

        $this->actingAs($user, 'sanctum')->getJson('/api/v1/favorites/ids')
            ->assertOk()
            ->assertJsonCount(2, 'data');
    }
}
