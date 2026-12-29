<?php

namespace Tests\Feature\Auth;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class RegisterTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_can_register_and_receives_a_token(): void
    {
        $response = $this->postJson('/api/v1/auth/register', [
            'name' => 'Ayesha Khan',
            'email' => 'Ayesha@Example.com',
            'password' => 'secret123',
            'password_confirmation' => 'secret123',
        ]);

        $response->assertCreated()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.user.email', 'ayesha@example.com')
            ->assertJsonPath('data.token_type', 'Bearer')
            ->assertJsonStructure(['success', 'message', 'data' => ['user' => ['id', 'name', 'email', 'avatar_url'], 'token']])
            ->assertJsonMissingPath('data.user.password')
            ->assertJsonMissingPath('data.user.google_id')
            ->assertJsonMissingPath('data.user.is_admin');

        $this->assertDatabaseHas('users', ['email' => 'ayesha@example.com', 'is_admin' => false]);
        $this->assertCount(1, User::first()->tokens);
    }

    public function test_registration_validates_input(): void
    {
        User::factory()->create(['email' => 'taken@example.com']);

        $this->postJson('/api/v1/auth/register', [
            'name' => '',
            'email' => 'taken@example.com',
            'password' => 'short',
            'password_confirmation' => 'different',
        ])
            ->assertUnprocessable()
            ->assertJsonPath('success', false)
            ->assertJsonValidationErrors(['name', 'email', 'password'], 'data.errors');
    }

    public function test_is_admin_cannot_be_mass_assigned_on_register(): void
    {
        $this->postJson('/api/v1/auth/register', [
            'name' => 'Sneaky',
            'email' => 'sneaky@example.com',
            'password' => 'secret123',
            'password_confirmation' => 'secret123',
            'is_admin' => true,
        ])->assertCreated();

        $this->assertFalse(User::where('email', 'sneaky@example.com')->first()->is_admin);
    }
}
