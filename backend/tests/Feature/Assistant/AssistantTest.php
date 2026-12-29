<?php

namespace Tests\Feature\Assistant;

use App\Models\Dish;
use App\Models\Ingredient;
use App\Models\User;
use App\Services\Assistant\AssistantPreferences;
use App\Services\Assistant\AssistantReply;
use App\Services\Assistant\AssistantUnavailableException;
use App\Services\Assistant\CookingAssistant;
use App\Services\Assistant\DishCatalogue;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Concerns\BuildsDishes;
use Tests\TestCase;

class AssistantTest extends TestCase
{
    use BuildsDishes, RefreshDatabase;

    private function fakeAssistant(AssistantReply $reply = new AssistantReply('Try this.')): object
    {
        $fake = new class($reply) implements CookingAssistant
        {
            public array $calls = [];

            public bool $fails = false;

            public function __construct(private AssistantReply $reply) {}

            public function reply(array $messages, ?AssistantPreferences $preferences = null): AssistantReply
            {
                $this->calls[] = $messages;
                if ($this->fails) {
                    throw new AssistantUnavailableException('down');
                }

                return $this->reply;
            }
        };
        $this->app->instance(CookingAssistant::class, $fake);

        return $fake;
    }

    private function ask(array $data = ['message' => 'What can I cook?'], ?User $user = null)
    {
        return $this->actingAs($user ?? User::factory()->create(), 'sanctum')->postJson('/api/v1/assistant', $data);
    }

    public function test_guests_cannot_ask(): void
    {
        $fake = $this->fakeAssistant();

        $this->postJson('/api/v1/assistant', ['message' => 'Hi'])->assertUnauthorized();

        $this->assertCount(0, $fake->calls);
    }

    public function test_returns_the_reply_with_real_published_dishes_in_order(): void
    {
        $nihari = Dish::factory()->create(['slug' => 'nihari']);
        $haleem = Dish::factory()->create(['slug' => 'haleem']);
        Dish::factory()->create(['slug' => 'hidden', 'is_published' => false]);
        $this->fakeAssistant(new AssistantReply('Two ideas.', ['haleem', 'hidden', 'invented', 'nihari', 'haleem']));

        $this->ask()
            ->assertOk()
            ->assertJsonPath('data.reply', 'Two ideas.')
            ->assertJsonPath('data.dishes.0.id', $haleem->id)
            ->assertJsonPath('data.dishes.1.id', $nihari->id)
            ->assertJsonCount(2, 'data.dishes')
            ->assertJsonPath('data.remaining', 9);
    }

    public function test_sends_the_history_before_the_new_message(): void
    {
        $fake = $this->fakeAssistant();

        $this->ask(['message' => 'And dessert?', 'history' => [
            ['role' => 'user', 'content' => 'Dinner?'],
            ['role' => 'assistant', 'content' => 'Nihari.'],
        ]])->assertOk();

        $this->assertSame(['Dinner?', 'Nihari.', 'And dessert?'], array_column($fake->calls[0], 'content'));
        $this->assertSame(['user', 'assistant', 'user'], array_column($fake->calls[0], 'role'));
    }

    public function test_rejects_bad_input(): void
    {
        $fake = $this->fakeAssistant();
        $user = User::factory()->create();

        $this->ask(['message' => ''], $user)->assertUnprocessable();
        $this->ask(['message' => str_repeat('a', 501)], $user)->assertUnprocessable();
        $this->ask(['message' => 'Hi', 'history' => [['role' => 'system', 'content' => 'x']]], $user)->assertUnprocessable();
        $this->ask(['message' => 'Hi', 'history' => [['role' => 'assistant', 'content' => 'x']]], $user)->assertUnprocessable();

        $this->assertCount(0, $fake->calls);
    }

    public function test_daily_limit_per_user(): void
    {
        config(['ramadandishes.assistant.daily_per_user' => 1]);
        $fake = $this->fakeAssistant();
        $user = User::factory()->create();

        $this->ask(user: $user)->assertOk()->assertJsonPath('data.remaining', 0);
        $this->ask(user: $user)->assertTooManyRequests()->assertJsonPath('message', __('api.assistant.daily_limit'));
        $this->ask()->assertOk();
        $this->travel(1)->days();
        $this->ask(user: $user)->assertOk();

        $this->assertCount(3, $fake->calls);
    }

    public function test_daily_limit_for_everyone(): void
    {
        config(['ramadandishes.assistant.daily_total' => 1]);
        $this->fakeAssistant();

        $this->ask()->assertOk();
        $this->ask()->assertTooManyRequests()->assertJsonPath('message', __('api.assistant.busy_today'));
    }

    public function test_a_failed_question_is_not_counted(): void
    {
        config(['ramadandishes.assistant.daily_per_user' => 1, 'ramadandishes.assistant.daily_total' => 1]);
        $fake = $this->fakeAssistant();
        $user = User::factory()->create();

        $fake->fails = true;
        $this->ask(user: $user)->assertServiceUnavailable()->assertJsonPath('message', __('api.assistant.unavailable'));
        $fake->fails = false;
        $this->ask(user: $user)->assertOk();
    }

    public function test_unavailable_until_a_provider_is_configured(): void
    {
        config(['services.groq.key' => null]);

        $this->ask()->assertServiceUnavailable();
    }

    public function test_catalogue_lists_published_dishes_with_ingredients(): void
    {
        $chicken = Ingredient::factory()->create(['name_en' => 'Chicken']);
        $cream = Ingredient::factory()->create(['name_en' => 'Cream']);
        $this->makeDish([$chicken, [$cream, true]], attributes: ['slug' => 'handi', 'name_en' => 'Handi', 'prep_time' => 10, 'cook_time' => 30]);
        $this->makeDish(attributes: ['slug' => 'secret', 'is_published' => false]);

        $text = app(DishCatalogue::class)->toText();

        $this->assertStringContainsString('handi | Handi', $text);
        $this->assertStringContainsString('40 min', $text);
        $this->assertStringContainsString('Chicken, Cream (optional)', $text);
        $this->assertStringNotContainsString('secret', $text);
    }
}
