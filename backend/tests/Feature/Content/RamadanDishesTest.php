<?php

namespace Tests\Feature\Content;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Concerns\BuildsDishes;
use Tests\TestCase;

class RamadanDishesTest extends TestCase
{
    use BuildsDishes, RefreshDatabase;

    private function slugs(string $query = ''): array
    {
        return $this->getJson("/api/v1/dishes{$query}")->assertOk()->json('data.*.slug');
    }

    public function test_filters_by_meal_and_a_dish_can_be_for_both(): void
    {
        $this->makeDish(attributes: ['slug' => 'paratha', 'is_sehri' => true]);
        $this->makeDish(attributes: ['slug' => 'pakoray', 'is_iftar' => true, 'iftar_type' => 'snack']);
        $this->makeDish(attributes: ['slug' => 'lassi', 'is_sehri' => true, 'is_iftar' => true, 'iftar_type' => 'drink']);
        $this->makeDish(attributes: ['slug' => 'nihari']);

        $this->assertSame(['paratha', 'lassi'], $this->slugs('?meal=sehri'));
        $this->assertSame(['pakoray', 'lassi'], $this->slugs('?meal=iftar'));
        $this->assertSame(['paratha', 'pakoray', 'lassi', 'nihari'], $this->slugs());
        $this->getJson('/api/v1/dishes?meal=sehri')->assertJsonPath('data.1.meals', ['sehri', 'iftar']);
    }

    public function test_filters_by_iftar_type(): void
    {
        foreach (['snack', 'main', 'drink', 'sweet'] as $type) {
            $this->makeDish(attributes: ['slug' => $type, 'is_iftar' => true, 'iftar_type' => $type]);
        }
        // A type left over from before the dish stopped being for iftar.
        $this->makeDish(attributes: ['slug' => 'old', 'is_sehri' => true, 'iftar_type' => 'drink']);

        foreach (['snack', 'main', 'drink', 'sweet'] as $type) {
            $this->assertSame([$type], $this->slugs("?meal=iftar&iftar_type={$type}"));
        }
        $this->getJson('/api/v1/dishes?meal=sehri')->assertJsonPath('data.0.iftar_type', null);
    }

    public function test_only_approved_published_and_shared_dishes_are_listed(): void
    {
        $this->makeDish(attributes: ['slug' => 'approved', 'is_iftar' => true]);
        $this->makeDish(attributes: ['slug' => 'ai', 'is_iftar' => true, 'is_ai' => true, 'is_approved' => false]);
        $this->makeDish(attributes: ['slug' => 'draft', 'is_iftar' => true, 'is_published' => false]);
        $this->makeDish(attributes: ['slug' => 'personal', 'is_iftar' => true])
            ->forceFill(['user_id' => User::factory()->create()->id])->save();

        $this->assertSame(['approved'], $this->slugs());
        $this->assertSame(['approved'], $this->slugs('?meal=iftar'));
    }

    public function test_pages_and_validation(): void
    {
        foreach (range(1, 3) as $n) {
            $this->makeDish(attributes: ['is_sehri' => true]);
        }

        $this->getJson('/api/v1/dishes?meal=sehri&per_page=2')->assertJsonCount(2, 'data')->assertJsonPath('meta.total', 3);
        $this->getJson('/api/v1/dishes?meal=lunch')->assertUnprocessable();
        $this->getJson('/api/v1/dishes?iftar_type=soup')->assertUnprocessable();
        $this->getJson('/api/v1/dishes?per_page=500')->assertUnprocessable();
    }

    public function test_recipe_shows_its_source(): void
    {
        $this->makeDish(attributes: ['slug' => 'credited', 'source_name' => 'Ammi', 'source_url' => 'https://example.com/r']);
        $this->makeDish(attributes: ['slug' => 'own']);

        $this->getJson('/api/v1/dishes/credited')->assertJsonPath('data.source', ['name' => 'Ammi', 'url' => 'https://example.com/r']);
        $this->getJson('/api/v1/dishes/own')->assertJsonPath('data.source', null);
    }
}
