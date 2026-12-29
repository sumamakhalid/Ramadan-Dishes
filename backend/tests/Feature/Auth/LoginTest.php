<?php

namespace Tests\Feature\Auth;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class LoginTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_can_login_with_correct_credentials(): void
    {
        $user = User::factory()->create(['email' => 'sara@example.com', 'password' => 'secret123']);

        $this->postJson('/api/v1/auth/login', ['email' => 'SARA@example.com', 'password' => 'secret123'])
            ->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.user.id', $user->id)
            ->assertJsonStructure(['data' => ['token']]);
    }

    public function test_login_fails_with_wrong_password(): void
    {
        User::factory()->create(['email' => 'sara@example.com', 'password' => 'secret123']);

        $this->postJson('/api/v1/auth/login', ['email' => 'sara@example.com', 'password' => 'wrong-pass1'])
            ->assertUnprocessable()
            ->assertJsonPath('success', false)
            ->assertJsonPath('message', __('auth.failed'))
            ->assertJsonValidationErrors(['email'], 'data.errors');
    }

    public function test_login_fails_with_unknown_email(): void
    {
        $this->postJson('/api/v1/auth/login', ['email' => 'nobody@example.com', 'password' => 'secret123'])
            ->assertUnprocessable()
            ->assertJsonPath('message', __('auth.failed'));
    }

    public function test_google_only_user_cannot_login_with_password(): void
    {
        User::factory()->create(['email' => 'g@example.com', 'password' => null, 'google_id' => 'g-1']);

        $this->postJson('/api/v1/auth/login', ['email' => 'g@example.com', 'password' => 'anything1'])
            ->assertUnprocessable();
    }

    public function test_login_is_rate_limited(): void
    {
        User::factory()->create(['email' => 'sara@example.com', 'password' => 'secret123']);

        for ($i = 0; $i < 5; $i++) {
            $this->postJson('/api/v1/auth/login', ['email' => 'sara@example.com', 'password' => 'wrong-pass1']);
        }

        $this->postJson('/api/v1/auth/login', ['email' => 'sara@example.com', 'password' => 'secret123'])
            ->assertTooManyRequests()
            ->assertJsonPath('success', false);
    }
}
