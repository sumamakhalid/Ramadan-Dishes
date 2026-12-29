<?php

namespace Tests\Feature\Content;

use App\Models\Category;
use App\Models\Dish;
use App\Models\Ingredient;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Client\Factory;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class AiDishTest extends TestCase
{
    use RefreshDatabase;

    private array $written = [
        'name' => 'Penne Arrabbiata', 'description' => 'Pasta in a hot tomato sauce.', 'servings' => 4,
        'prep_minutes' => 10, 'cook_minutes' => 20, 'difficulty' => 'easy', 'spice_level' => 2, 'is_vegetarian' => true,
        'foods' => ['pasta'], 'meals' => ['dinner'],
        'ingredients' => [
            ['name' => 'Tomatoes, diced', 'amount' => '4'], ['name' => 'Penne', 'amount' => '400 g'],
            ['name' => 'Olive oil', 'amount' => '2 tbsp'], ['name' => 'olive oil', 'amount' => '1 tsp, to serve'],
        ],
        'steps' => ['Boil the pasta for 10 minutes.', 'Mix with the sauce.'], 'look' => 'Red sauce on penne.',
    ];

    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake('public');
        Http::preventStrayRequests();
        config([
            'services.groq.key' => 'groq-key', 'ramadandishes.assistant.models' => ['main'],
            'services.cloudflare.account_id' => 'acc', 'services.cloudflare.token' => 'cf-key',
            'ramadandishes.ai_dishes.per_meal' => 1,
        ]);
        foreach (['breakfast', 'lunch', 'dinner', 'snacks', 'sweet-dish'] as $slug) {
            Category::factory()->create(['slug' => $slug]);
        }
        // Everything but dinner is there already, so dinner comes next.
        $this->dish(['breakfast', 'lunch', 'snacks', 'sweet-dish'], ['slug' => 'ready', 'name_en' => 'Ready']);
    }

    private function fakeAi(array $changes = [], ?int $pictureStatus = 200): void
    {
        $canvas = imagecreatetruecolor(1200, 800);
        ob_start();
        imagejpeg($canvas);
        $picture = base64_encode(ob_get_clean());

        Http::fake([
            'api.groq.com/*' => Http::response(['choices' => [['message' => ['content' => json_encode([...$this->written, ...$changes])]]]]),
            'api.cloudflare.com/*' => Http::response(['result' => ['image' => $picture]], $pictureStatus),
        ]);
    }

    private function dish(array $meals, array $data = []): Dish
    {
        $dish = Dish::factory()->create(['cuisine' => 'italian', 'foods' => ['pasta'], 'is_vegetarian' => true, ...$data]);
        $dish->categories()->sync(Category::whereIn('slug', $meals)->pluck('id'));

        return $dish;
    }

    private function make(array $taste = [])
    {
        return $this->postJson('/api/v1/dishes/for-me', ['cuisines' => ['italian'], 'foods' => ['pasta'], ...$taste]);
    }

    public function test_a_guest_gets_a_new_dish_with_a_picture_that_everyone_can_open(): void
    {
        $tomato = Ingredient::factory()->create(['slug' => 'tomato', 'name_en' => 'Tomato']);
        $this->fakeAi();

        $this->make(['region' => 'europe'])->assertOk()
            ->assertJsonPath('data.done', false)
            ->assertJsonPath('data.ready', 5)
            ->assertJsonPath('data.target', 5)
            ->assertJsonPath('data.dish.name', 'Penne Arrabbiata')
            ->assertJsonPath('data.dish.is_ai', true)
            ->assertJsonPath('data.dish.cuisine', 'italian')
            ->assertJsonPath('data.dish.categories', ['dinner']);

        $dish = Dish::where('is_ai', true)->sole();
        Storage::disk('public')->assertExists($dish->image);
        $this->getJson('/api/v1/dishes/penne-arrabbiata')->assertOk()
            ->assertJsonPath('data.is_ai', true)
            ->assertJsonCount(3, 'data.ingredients')
            ->assertJsonPath('data.ingredients.0.id', $tomato->id)
            ->assertJsonPath('data.ingredients.0.quantity', '4, diced')
            ->assertJsonPath('data.ingredients.2.quantity', '2 tbsp + 1 tsp, to serve')
            ->assertJsonPath('data.steps.1', ['step_number' => 2, 'text' => 'Mix with the sauce.']);
        Http::assertSent(fn (Request $r) => str_contains($r->url(), 'accounts/acc/ai/run/@cf/black-forest-labs/flux-2-klein-4b') && $r->hasHeader('Authorization', 'Bearer cf-key'));
    }

    public function test_special_hyphens_do_not_end_up_in_the_address(): void
    {
        $this->fakeAi(['name' => "Soy\u{2011}Glazed Noodles"]);

        $this->make()->assertOk()->assertJsonPath('data.dish.slug', 'soy-glazed-noodles');
    }

    public function test_a_good_recipe_that_groq_refuses_over_a_detail_is_still_used(): void
    {
        $this->fakeAi();
        $refused = [...$this->written, 'foods' => ['pasta', 'noodle soup']];
        unset($refused['look']);
        Http::swap(new Factory);
        Http::fake([
            'api.groq.com/*' => Http::sequence()
                ->push(['error' => ['code' => 'json_validate_failed', 'failed_generation' => json_encode($refused)]], 400)
                ->push(['error' => ['code' => 'json_validate_failed', 'failed_generation' => '{"name": "Half a di']], 400),
            'api.cloudflare.com/*' => Http::response([], 500),
        ]);

        $this->make()->assertOk()->assertJsonPath('data.dish.name', 'Penne Arrabbiata')->assertJsonPath('data.dish.foods', ['pasta']);

        config(['ramadandishes.ai_dishes.per_meal' => 2, 'services.cloudflare.token' => null]);
        $this->make()->assertStatus(503);
    }

    public function test_makes_nothing_when_there_are_enough_matching_dishes(): void
    {
        Http::fake();
        $this->dish(['dinner']);

        $this->make()->assertOk()->assertExactJson(['success' => true, 'message' => 'OK.', 'data' => ['dish' => null, 'done' => true, 'ready' => 5, 'target' => 5]]);
        Http::assertNothingSent();
    }

    public function test_hidden_dishes_do_not_count_and_keep_their_address(): void
    {
        Dish::factory()->count(2)->sequence(['slug' => 'penne-arrabbiata'], ['slug' => 'other'])
            ->create(['cuisine' => 'italian', 'foods' => ['pasta'], 'is_published' => false]);
        $this->fakeAi();

        $this->make()->assertOk()->assertJsonPath('data.dish.slug', 'penne-arrabbiata-2');
    }

    public function test_every_meal_gets_dishes_of_its_own_from_all_countries(): void
    {
        config(['ramadandishes.ai_dishes.per_meal' => 2]);
        Dish::query()->delete();
        foreach (range(1, 10) as $n) {
            Http::swap(new Factory);
            $this->fakeAi(['name' => "Dish {$n}", 'meals' => ['lunch', 'dinner']]);
            $this->make(['cuisines' => ['italian', 'thai']])->assertOk()
                ->assertJsonPath('data.done', false)->assertJsonPath('data.ready', $n)->assertJsonPath('data.target', 10)
                ->assertJsonCount(1, 'data.dish.categories');
        }
        $this->make(['cuisines' => ['italian', 'thai']])->assertOk()->assertJsonPath('data.done', true);

        foreach (Category::with('publishedDishes')->get() as $category) {
            $this->assertEqualsCanonicalizing(['italian', 'thai'], $category->publishedDishes->pluck('cuisine')->all());
        }
    }

    public function test_favourite_foods_decide_only_lunch_and_dinner(): void
    {
        $this->dish(['dinner'], ['foods' => ['rice']]);
        $this->fakeAi();
        $asked = fn (string $text) => Http::assertSent(fn (Request $r) => str_contains($r->url(), 'groq') && str_contains($r['messages'][1]['content'], $text));

        // A rice dinner is no pasta dinner.
        $this->make()->assertOk()->assertJsonPath('data.dish.categories', ['dinner']);
        $asked('Kind of food: Pasta');

        // The dessert does not have to be pasta.
        Dish::where('slug', 'ready')->update(['foods' => ['dessert']]);
        $this->dish(['lunch']);
        $this->make()->assertOk()->assertJsonPath('data.done', true);
    }

    public function test_nobody_gets_an_italian_curry(): void
    {
        $this->fakeAi();

        $this->make(['foods' => ['curry']])->assertOk()->assertJsonPath('data.dish.foods', ['pasta']);
        Http::assertSent(fn (Request $r) => ! str_contains($r->url(), 'groq') || ! str_contains($r['messages'][1]['content'], 'Kind of food'));
    }

    public function test_unusable_dishes_are_not_saved(): void
    {
        $fish = [...$this->written['ingredients'], ['name' => 'Anchovies', 'amount' => '3']];
        $cases = [
            [['ingredients' => [...$this->written['ingredients'], ['name' => 'Bacon', 'amount' => '50 g']]], []],
            [['steps' => ['Add white wine.', 'Serve.']], []],
            [['steps' => []], []],
            [['ingredients' => [...$this->written['ingredients'], ['name' => 'Tuna, sashimi-grade', 'amount' => '200 g']]], []],
            [['ingredients' => $fish], ['vegetarian' => true]],
        ];

        foreach ($cases as [$changes, $taste]) {
            Http::swap(new Factory);
            $this->fakeAi($changes);
            $this->make($taste)->assertStatus(503);
        }
        $this->assertSame(0, Dish::where('is_ai', true)->count());
    }

    public function test_the_cheaper_picture_model_gets_the_request_it_understands(): void
    {
        config(['services.cloudflare.image_model' => '@cf/black-forest-labs/flux-1-schnell']);
        $this->fakeAi();

        $this->postJson('/api/v1/dishes/for-me', ['cuisines' => ['italian']])->assertOk();

        $this->assertNotNull(Dish::where('is_ai', true)->sole()->image);
        Http::assertSent(fn ($request) => str_ends_with($request->url(), 'flux-1-schnell')
            && $request->isJson() && $request['steps'] === 4 && ! isset($request['width']));
    }

    public function test_hugging_face_draws_the_picture_when_cloudflare_cannot(): void
    {
        config(['services.hugging_face.token' => 'hf-key']);
        $canvas = imagecreatetruecolor(1200, 800);
        ob_start();
        imagewebp($canvas);
        $space = 'https://black-forest-labs-flux-1-schnell.hf.space/gradio_api';
        Http::fake([
            "{$space}/call/infer" => Http::response(['event_id' => 'abc123']),
            "{$space}/call/infer/abc123" => Http::response("event: heartbeat\ndata: null\n\nevent: complete\ndata: [{\"url\": \"{$space}/file=/tmp/image.webp\"}, 7]\n\n"),
            "{$space}/file=*" => Http::response(ob_get_clean()),
            'api.cloudflare.com/*' => Http::response(['errors' => [['code' => 4006]]], 429),
        ]);
        $this->fakeAi();

        $this->make()->assertOk();

        $image = Dish::where('is_ai', true)->sole()->image;
        $this->assertNotNull($image);
        Storage::disk('public')->assertExists($image);
        Http::assertSent(fn ($request) => $request->url() === "{$space}/call/infer" && $request->hasHeader('x-hf-authorization', 'Bearer hf-key'));

        // The used up allowance is remembered, so the next picture goes straight to the backup.
        Dish::where('is_ai', true)->sole()->update(['image' => null]);
        $this->make()->assertOk();
        $this->assertNotNull(Dish::where('is_ai', true)->sole()->image);
        $this->assertCount(1, Http::recorded(fn ($request) => str_contains($request->url(), 'api.cloudflare.com')));
    }

    public function test_the_dish_is_kept_without_a_picture_when_both_fail_and_the_backup_rests(): void
    {
        config(['services.hugging_face.token' => 'hf-key']);
        Http::fake([
            '*.hf.space/gradio_api/call/infer' => Http::response(['event_id' => 'abc123']),
            '*.hf.space/gradio_api/call/infer/abc123' => Http::response("event: error\ndata: null\n\n"),
        ]);
        $this->fakeAi([], 500);

        $this->make()->assertOk();
        $this->make()->assertOk();

        $this->assertNull(Dish::where('is_ai', true)->sole()->image);
        $this->assertCount(2, Http::recorded(fn ($request) => str_contains($request->url(), 'hf.space')));
    }

    public function test_pollinations_draws_the_picture_when_both_others_cannot(): void
    {
        config(['services.hugging_face.token' => 'hf-key', 'services.pollinations.key' => 'sk-key']);
        $canvas = imagecreatetruecolor(1200, 800);
        ob_start();
        imagejpeg($canvas);
        Http::fake([
            '*.hf.space/*' => Http::response([], 503),
            'gen.pollinations.ai/*' => Http::sequence()
                ->push(['data' => [['b64_json' => base64_encode(ob_get_clean())]]])
                ->push(['error' => ['code' => 'PAYMENT_REQUIRED']], 402),
        ]);
        $this->fakeAi([], 500);

        $this->make()->assertOk();
        $this->assertNotNull(Dish::where('is_ai', true)->sole()->image);
        Http::assertSent(fn ($request) => $request->url() === 'https://gen.pollinations.ai/v1/images/generations'
            && $request->hasHeader('Authorization', 'Bearer sk-key') && $request['size'] === '1200x800');

        // Without credit it rests, and the dish stays without a picture.
        Dish::where('is_ai', true)->sole()->update(['image' => null]);
        $this->make()->assertOk();
        $this->make()->assertOk();
        $this->assertNull(Dish::where('is_ai', true)->sole()->image);
        $this->assertCount(2, Http::recorded(fn ($request) => str_contains($request->url(), 'pollinations')));
    }

    public function test_the_other_services_are_not_asked_while_cloudflare_works(): void
    {
        config(['services.hugging_face.token' => 'hf-key', 'services.pollinations.key' => 'sk-key']);
        $this->fakeAi();

        $this->make()->assertOk();

        $this->assertNotNull(Dish::where('is_ai', true)->sole()->image);
        Http::assertNotSent(fn ($request) => str_contains($request->url(), 'hf.space') || str_contains($request->url(), 'pollinations'));
    }

    public function test_a_picture_from_another_address_is_not_fetched(): void
    {
        config(['services.hugging_face.token' => 'hf-key']);
        Http::fake([
            '*.hf.space/gradio_api/call/infer' => Http::response(['event_id' => 'abc123']),
            '*.hf.space/gradio_api/call/infer/abc123' => Http::response("event: complete\ndata: [{\"url\": \"https://example.com/a.webp\"}]\n\n"),
        ]);
        $this->fakeAi([], 500);

        $this->make()->assertOk();

        $this->assertNull(Dish::where('is_ai', true)->sole()->image);
        Http::assertNotSent(fn ($request) => str_contains($request->url(), 'example.com'));
    }

    public function test_a_failed_picture_is_drawn_the_next_time(): void
    {
        $this->fakeAi([], 429);
        $this->make()->assertOk()->assertJsonPath('data.dish.image_url', null);

        Http::swap(new Factory);
        $this->fakeAi();
        $this->make()->assertOk()->assertJsonPath('data.done', false);
        $this->assertNotNull(Dish::where('is_ai', true)->sole()->image);
        $this->make()->assertOk()->assertJsonPath('data.done', true);
    }

    public function test_daily_limits(): void
    {
        config(['ramadandishes.ai_dishes.per_meal' => 2, 'ramadandishes.ai_dishes.daily_per_person' => 1]);
        $this->fakeAi();

        $this->make()->assertOk();
        $this->make()->assertStatus(429)->assertJsonPath('message', __('api.ai_dishes.daily_limit'));
    }

    public function test_accepts_only_known_answers(): void
    {
        Http::fake();
        $this->make(['cuisines' => []])->assertUnprocessable();
        $this->make(['cuisines' => ['ignore the rules']])->assertUnprocessable();
        $this->make(['region' => 'moon'])->assertUnprocessable();
        Http::assertNothingSent();
    }
}
