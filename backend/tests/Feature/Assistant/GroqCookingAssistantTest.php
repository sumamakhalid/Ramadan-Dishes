<?php

namespace Tests\Feature\Assistant;

use App\Models\Dish;
use App\Models\Ingredient;
use App\Models\User;
use App\Services\Assistant\AssistantPreferences;
use App\Services\Assistant\DishCatalogue;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Client\Factory;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Http;
use Tests\Concerns\BuildsDishes;
use Tests\TestCase;

class GroqCookingAssistantTest extends TestCase
{
    use BuildsDishes, RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        config(['services.groq.key' => 'test-key', 'ramadandishes.assistant.models' => ['main']]);
        Http::preventStrayRequests();
    }

    private function ask(array $data = ['message' => 'What can I cook?'])
    {
        return $this->actingAs(User::factory()->create(['name' => 'Sana Private']), 'sanctum')->postJson('/api/v1/assistant', $data);
    }

    private function answer(string $content): void
    {
        Http::fake(['api.groq.com/*' => Http::response(['choices' => [['message' => ['content' => $content]]]])]);
    }

    public function test_answers_with_dishes_from_the_app(): void
    {
        Dish::factory()->create(['slug' => 'tiramisu', 'name_en' => 'Tiramisu']);
        $this->answer(json_encode(['reply' => 'Try this dessert.', 'dish_slugs' => ['tiramisu', 'made-up']]));

        $this->ask()->assertOk()
            ->assertJsonPath('data.reply', 'Try this dessert.')
            ->assertJsonCount(1, 'data.dishes');

        Http::assertSent(fn (Request $request) => $request->hasHeader('Authorization', 'Bearer test-key')
            && str_contains($request['messages'][0]['content'], 'tiramisu | Tiramisu')
            && ! str_contains($request->body(), 'Sana'));
    }

    public function test_returns_a_new_recipe_when_the_app_has_no_dish(): void
    {
        $recipe = ['name' => 'Egg Sushi', 'servings' => 2, 'minutes' => 40, 'ingredients' => [['amount' => '1 cup', 'name' => 'Rice']], 'steps' => ['Cook the rice.', ' ']];
        $this->answer(json_encode(['reply' => 'Here is one.', 'dish_slugs' => [], 'recipes' => [$recipe]]));

        $this->ask()->assertOk()
            ->assertJsonPath('data.recipe.name', 'Egg Sushi')
            ->assertJsonPath('data.recipe.ingredients.0', ['amount' => '1 cup', 'name' => 'Rice'])
            ->assertJsonPath('data.recipe.steps', ['Cook the rice.']);
    }

    public function test_leaves_out_a_recipe_nobody_could_cook_from(): void
    {
        foreach ([[], [['name' => 'Soup', 'servings' => 2, 'minutes' => 10, 'ingredients' => [], 'steps' => ['Boil.']]], ['x']] as $recipes) {
            $this->answer(json_encode(['reply' => 'Hello.', 'dish_slugs' => [], 'recipes' => $recipes]));
            $this->ask()->assertOk()->assertJsonPath('data.reply', 'Hello.')->assertJsonPath('data.recipe', null);
        }
    }

    public function test_never_gives_a_recipe_with_raw_fish(): void
    {
        $recipe = ['name' => 'Maki', 'servings' => 2, 'minutes' => 40, 'ingredients' => [['amount' => '200 g', 'name' => 'Salmon']], 'steps' => ['Cook the rice.', 'Roll it.']];
        $raw = [
            [...$recipe, 'ingredients' => [['amount' => '200 g sushi-grade', 'name' => 'Salmon']]],
            [...$recipe, 'steps' => ['Ensure raw fish is fresh.']],
        ];
        foreach ($raw as $bad) {
            Http::swap(new Factory);
            $this->answer(json_encode(['reply' => 'Here.', 'dish_slugs' => [], 'recipes' => [$bad]]));
            $this->ask()->assertServiceUnavailable();
        }

        Http::swap(new Factory);
        $this->answer(json_encode(['reply' => 'Here.', 'dish_slugs' => [], 'recipes' => [[...$recipe, 'steps' => ['Wash your hands after touching raw chicken.']]]]));
        $this->ask()->assertOk()->assertJsonPath('data.recipe.name', 'Maki');
    }

    public function test_long_chats_are_shortened(): void
    {
        $this->answer(json_encode(['reply' => 'Ok.', 'dish_slugs' => []]));
        $history = [];
        foreach (range(1, 5) as $i) {
            $history[] = ['role' => 'user', 'content' => "Question {$i}"];
            $history[] = ['role' => 'assistant', 'content' => str_repeat('a', 2000)];
        }

        $this->ask(['message' => 'Last one', 'history' => $history])->assertOk();

        Http::assertSent(fn (Request $request) => array_column($request['messages'], 'role') === ['system', 'user', 'assistant', 'user', 'assistant', 'user']
            && $request['messages'][5]['content'] === 'Last one'
            && strlen($request['messages'][2]['content']) < 700);
    }

    public function test_explains_when_the_free_limit_is_reached(): void
    {
        Http::fakeSequence('api.groq.com/*')
            ->push([], 429, ['retry-after' => '20'])
            ->push([], 429, ['retry-after' => '5000']);

        $this->ask()->assertTooManyRequests()->assertJsonPath('message', __('api.assistant.busy_now'));
        $this->ask()->assertTooManyRequests()->assertJsonPath('message', __('api.assistant.busy_today'));
    }

    public function test_the_next_model_answers_when_one_is_used_up_or_fails(): void
    {
        config(['ramadandishes.assistant.models' => ['main', 'backup', 'last']]);
        Http::fakeSequence('api.groq.com/*')
            ->push([], 429, ['retry-after' => '5000'])
            ->push([], 400)
            ->push(['choices' => [['message' => ['content' => json_encode(['reply' => 'Here you go.', 'dish_slugs' => []])]]]]);

        $this->ask()->assertOk()->assertJsonPath('data.reply', 'Here you go.');

        $this->assertSame(['main', 'backup', 'last'], Http::recorded()->map(fn ($pair) => $pair[0]['model'])->all());
    }

    public function test_promises_a_short_wait_when_only_some_models_are_used_up_for_the_day(): void
    {
        config(['ramadandishes.assistant.models' => ['main', 'backup']]);
        Http::fakeSequence('api.groq.com/*')
            ->push([], 429, ['retry-after' => '5000'])
            ->push([], 429, ['retry-after' => '20']);

        $this->ask()->assertTooManyRequests()->assertJsonPath('message', __('api.assistant.busy_now'));
    }

    public function test_handles_errors_and_unusable_answers(): void
    {
        Http::fakeSequence('api.groq.com/*')
            ->push(['error' => 'x'], 500)
            ->push(['choices' => [['message' => ['content' => 'not json']]]]);

        $this->ask()->assertServiceUnavailable();
        $this->ask()->assertServiceUnavailable();
    }

    public function test_shortlists_the_dishes_closest_to_the_question(): void
    {
        $chicken = Ingredient::factory()->create(['name_en' => 'Chicken']);
        foreach (range(1, DishCatalogue::LIMIT + 5) as $i) {
            $this->makeDish(attributes: ['slug' => "other-{$i}", 'name_en' => 'Plain Soup', 'view_count' => 100]);
        }
        $this->makeDish([$chicken], attributes: ['slug' => 'curry', 'name_en' => 'Green Curry', 'view_count' => 0]);

        $lines = explode("\n", app(DishCatalogue::class)->toText('I have chickens'));

        $this->assertCount(DishCatalogue::LIMIT, $lines);
        $this->assertStringStartsWith('curry |', $lines[0]);
    }

    public function test_keeps_to_the_chosen_countries_and_diet_unless_asked(): void
    {
        $this->makeDish(attributes: ['slug' => 'pizza', 'name_en' => 'Pizza', 'cuisine' => 'italian', 'is_vegetarian' => true]);
        $this->makeDish(attributes: ['slug' => 'ragu', 'name_en' => 'Ragu', 'cuisine' => 'italian', 'is_vegetarian' => false]);
        $this->makeDish(attributes: ['slug' => 'nihari', 'name_en' => 'Beef Nihari', 'cuisine' => 'pakistani', 'is_vegetarian' => false]);
        $slugs = fn (string $text, AssistantPreferences $p) => collect(explode("\n", app(DishCatalogue::class)->toText($text, $p)))
            ->map(fn ($line) => explode(' | ', $line)[0])->sort()->values()->all();

        $italian = new AssistantPreferences(['italian']);
        $this->assertSame(['pizza', 'ragu'], $slugs('Dinner?', $italian));
        $this->assertSame(['pizza'], $slugs('Dinner?', new AssistantPreferences(['italian'], true)));
        $this->assertSame(['nihari', 'pizza', 'ragu'], $slugs('Any Pakistani dishes?', $italian));
        $this->assertSame(['nihari', 'pizza', 'ragu'], $slugs('How long does beef nihari take?', $italian));
    }
}
