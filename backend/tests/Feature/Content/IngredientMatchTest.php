<?php

namespace Tests\Feature\Content;

use App\Models\Category;
use App\Models\Ingredient;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Concerns\BuildsDishes;
use Tests\TestCase;

class IngredientMatchTest extends TestCase
{
    use BuildsDishes, RefreshDatabase;

    /** @var array<string, Ingredient> */
    private array $i = [];

    protected function setUp(): void
    {
        parent::setUp();

        foreach (['egg', 'potato', 'onion', 'tomato', 'chicken', 'rice', 'yogurt', 'coriander'] as $slug) {
            $this->i[$slug] = Ingredient::factory()->create(['slug' => $slug, 'name_en' => ucfirst($slug)]);
        }
        foreach (['salt', 'oil', 'turmeric'] as $slug) {
            $this->i[$slug] = Ingredient::factory()->pantryStaple()->create(['slug' => $slug, 'name_en' => ucfirst($slug)]);
        }
    }

    private function match(array $slugs, ?string $category = null)
    {
        return $this->postJson('/api/v1/dishes/match', array_filter([
            'ingredient_ids' => collect($slugs)->map(fn ($s) => $this->i[$s]->id)->all(),
            'category' => $category,
        ]));
    }

    public function test_can_make_and_almost_lists(): void
    {
        $i = $this->i;
        // Needs egg, potato, onion (+ staples, + optional coriander) → can make.
        $alooAnday = $this->makeDish([$i['egg'], $i['potato'], $i['onion'], $i['salt'], $i['oil'], [$i['coriander'], true]], attributes: ['slug' => 'aloo-anday']);
        // Needs egg, onion, tomato → missing tomato (almost, 67%).
        $omelette = $this->makeDish([$i['egg'], $i['onion'], $i['tomato'], $i['salt']], attributes: ['slug' => 'omelette']);
        // Needs potato, chicken, rice → missing chicken + rice (almost, 33%).
        $pulao = $this->makeDish([$i['potato'], $i['chicken'], $i['rice']], attributes: ['slug' => 'pulao']);
        // Needs chicken, rice, yogurt, tomato → missing 4 (excluded).
        $this->makeDish([$i['chicken'], $i['rice'], $i['yogurt'], $i['tomato']], attributes: ['slug' => 'biryani']);
        // Missing only 1 but uses none of the user's ingredients → excluded.
        $this->makeDish([$i['yogurt'], $i['turmeric']], attributes: ['slug' => 'raita']);

        $response = $this->match(['egg', 'potato', 'onion'])->assertOk();

        $response
            ->assertJsonCount(1, 'data.can_make')
            ->assertJsonPath('data.can_make.0.slug', 'aloo-anday')
            ->assertJsonPath('data.can_make.0.match_percentage', 100)
            ->assertJsonPath('data.can_make.0.missing_ingredients', [])
            ->assertJsonCount(2, 'data.almost')
            ->assertJsonPath('data.almost.0.slug', 'omelette')
            ->assertJsonPath('data.almost.0.match_percentage', 67)
            ->assertJsonPath('data.almost.0.missing_ingredients.0.slug', 'tomato')
            ->assertJsonPath('data.almost.1.slug', 'pulao')
            ->assertJsonPath('data.almost.1.match_percentage', 33)
            ->assertJsonCount(2, 'data.almost.1.missing_ingredients')
            ->assertJsonStructure(['data' => ['almost' => [['id', 'name', 'image_url', 'total_time', 'missing_ingredients' => [['id', 'slug', 'name']]]]]]);
    }

    public function test_optional_ingredients_and_pantry_staples_never_block_a_match(): void
    {
        $i = $this->i;
        $this->makeDish([$i['egg'], $i['salt'], $i['oil'], $i['turmeric'], [$i['tomato'], true], [$i['coriander'], true]], attributes: ['slug' => 'fried-egg']);

        $this->match(['egg'])
            ->assertJsonPath('data.can_make.0.slug', 'fried-egg')
            ->assertJsonPath('data.can_make.0.required_count', 1)
            ->assertJsonPath('data.can_make.0.match_percentage', 100);
    }

    public function test_ties_are_sorted_by_total_time(): void
    {
        $i = $this->i;
        $this->makeDish([$i['egg']], attributes: ['slug' => 'slow', 'prep_time' => 30, 'cook_time' => 30]);
        $this->makeDish([$i['egg']], attributes: ['slug' => 'fast', 'prep_time' => 5, 'cook_time' => 5]);

        $this->match(['egg'])
            ->assertJsonPath('data.can_make.0.slug', 'fast')
            ->assertJsonPath('data.can_make.1.slug', 'slow');
    }

    public function test_category_filter_and_unpublished_dishes(): void
    {
        $i = $this->i;
        $breakfast = Category::factory()->create(['slug' => 'breakfast']);
        $this->makeDish([$i['egg']], [$breakfast], ['slug' => 'in-breakfast']);
        $this->makeDish([$i['egg']], attributes: ['slug' => 'elsewhere']);
        $this->makeDish([$i['egg']], [$breakfast], ['slug' => 'hidden', 'is_published' => false]);

        $this->match(['egg'], 'breakfast')
            ->assertJsonCount(1, 'data.can_make')
            ->assertJsonPath('data.can_make.0.slug', 'in-breakfast');
    }

    public function test_fewest_missing_items_come_first(): void
    {
        $i = $this->i;
        // Missing 2 of 5 (60%) comes after missing 1 of 2 (50%).
        $this->makeDish([$i['egg'], $i['potato'], $i['onion'], $i['chicken'], $i['rice']], attributes: ['slug' => 'two-missing']);
        $this->makeDish([$i['egg'], $i['tomato']], attributes: ['slug' => 'one-missing']);

        $this->match(['egg', 'potato', 'onion'])
            ->assertJsonPath('data.almost.0.slug', 'one-missing')
            ->assertJsonPath('data.almost.1.slug', 'two-missing')
            ->assertJsonPath('data.closest', []);
    }

    public function test_the_three_closest_dishes_are_offered_when_nothing_matches(): void
    {
        $i = $this->i;
        $this->makeDish([$i['egg'], $i['chicken'], $i['rice'], $i['yogurt'], $i['tomato']], attributes: ['slug' => 'misses-four']);
        $this->makeDish([$i['egg'], $i['chicken'], $i['rice'], $i['yogurt']], attributes: ['slug' => 'misses-three']);
        // Misses less, but uses nothing the person has.
        $this->makeDish([$i['potato']], attributes: ['slug' => 'unrelated-one']);
        $this->makeDish([$i['potato'], $i['onion']], attributes: ['slug' => 'unrelated-two']);

        $this->match(['egg'])
            ->assertJsonPath('data.can_make', [])
            ->assertJsonPath('data.almost', [])
            ->assertJsonCount(3, 'data.closest')
            ->assertJsonCount(3, 'data.closest.0.missing_ingredients')
            ->assertJsonPath('data.closest.0.slug', 'misses-three')
            ->assertJsonPath('data.closest.1.slug', 'misses-four')
            ->assertJsonPath('data.closest.2.slug', 'unrelated-one');
    }

    public function test_only_approved_dishes_of_the_chosen_meal_are_found(): void
    {
        $i = $this->i;
        $this->makeDish([$i['egg']], attributes: ['slug' => 'sehri-dish', 'is_sehri' => true]);
        $this->makeDish([$i['egg']], attributes: ['slug' => 'iftar-dish', 'is_iftar' => true]);
        $this->makeDish([$i['egg']], attributes: ['slug' => 'unchecked', 'is_sehri' => true, 'is_approved' => false]);

        $this->assertEqualsCanonicalizing(['sehri-dish', 'iftar-dish'], $this->match(['egg'])->json('data.can_make.*.slug'));
        $sehri = $this->postJson('/api/v1/dishes/match', ['ingredient_ids' => [$i['egg']->id], 'meal' => 'sehri']);
        $this->assertSame(['sehri-dish'], $sehri->json('data.can_make.*.slug'));
    }

    public function test_missing_ingredient_names_are_returned(): void
    {
        $i = $this->i;
        $this->makeDish([$i['egg'], $i['tomato']]);

        $this->postJson('/api/v1/dishes/match', ['ingredient_ids' => [$i['egg']->id]])
            ->assertJsonPath('data.almost.0.missing_ingredients.0.name', 'Tomato');
    }

    public function test_validation(): void
    {
        $this->postJson('/api/v1/dishes/match', ['ingredient_ids' => []])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['ingredient_ids'], 'data.errors');

        $this->postJson('/api/v1/dishes/match', ['ingredient_ids' => ['abc']])
            ->assertUnprocessable();
    }

    public function test_ingredients_endpoint_groups_and_flags(): void
    {
        $this->i['egg']->update(['group' => 'protein', 'is_common' => true]);

        $response = $this->getJson('/api/v1/ingredients')->assertOk();

        $protein = collect($response->json('data'))->firstWhere('key', 'protein');
        $this->assertSame('Protein', $protein['name']);
        $egg = collect($protein['ingredients'])->firstWhere('slug', 'egg');
        $this->assertTrue($egg['is_common']);
        $this->assertSame('Egg', $egg['name']);

        $basics = collect($response->json('data'))->firstWhere('key', 'basics');
        $this->assertTrue(collect($basics['ingredients'])->firstWhere('slug', 'salt')['is_pantry_staple']);
    }
}
