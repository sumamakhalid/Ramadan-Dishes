<?php

namespace Tests\Feature\Auth;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class SavedAnswersTest extends TestCase
{
    use RefreshDatabase;

    private array $answers = [
        'interests' => ['cuisine:italian', 'meal:sweet-dish', 'style:quick'],
        'foods' => ['pasta'],
        'region' => 'south-asia',
        'nationality' => 'PK',
        'diet' => 'veg',
    ];

    public function test_answers_come_back_when_logging_in_on_another_phone(): void
    {
        $user = User::factory()->create(['password' => 'secret-pass-1']);
        $this->actingAs($user, 'sanctum')->getJson('/api/v1/me')->assertOk()->assertJsonPath('data.answers', null);

        $this->putJson('/api/v1/me/answers', $this->answers)->assertOk()->assertJsonPath('data', null);

        $this->app['auth']->forgetGuards();
        $response = $this->postJson('/api/v1/auth/login', ['email' => $user->email, 'password' => 'secret-pass-1', 'device_name' => 'new phone'])->assertOk();
        $this->assertEquals($this->answers, $response->json('data.user.answers'));
    }

    public function test_new_answers_replace_the_old_ones_of_this_user_only(): void
    {
        $other = User::factory()->create();
        $other->forceFill(['answers' => $this->answers])->save();
        $user = User::factory()->create();
        $user->forceFill(['answers' => $this->answers])->save();

        $this->actingAs($user, 'sanctum')->putJson('/api/v1/me/answers', ['interests' => ['cuisine:thai'], 'foods' => []])->assertOk();

        $this->assertEquals(['interests' => ['cuisine:thai'], 'foods' => []], $user->fresh()->answers);
        $this->assertEquals($this->answers, $other->fresh()->answers);
    }

    public function test_guests_cannot_save_answers(): void
    {
        $this->putJson('/api/v1/me/answers', $this->answers)->assertUnauthorized();
    }

    #[DataProvider('invalid')]
    public function test_only_known_kinds_of_answers_are_saved(array $change): void
    {
        $user = User::factory()->create();

        $this->actingAs($user, 'sanctum')->putJson('/api/v1/me/answers', [...$this->answers, ...$change])->assertUnprocessable();

        $this->assertNull($user->fresh()->answers);
    }

    public static function invalid(): array
    {
        return [
            [['interests' => ['anything I like']]],
            [['interests' => 'cuisine:thai']],
            [['foods' => ['stones']]],
            [['region' => 'the moon']],
            [['nationality' => 'Pakistani']],
            [['diet' => 'vegan']],
        ];
    }
}
