<?php

namespace Tests\Feature\Auth;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class SessionTest extends TestCase
{
    use RefreshDatabase;

    public function test_me_requires_authentication(): void
    {
        $this->getJson('/api/v1/me')
            ->assertUnauthorized()
            ->assertExactJson(['success' => false, 'message' => __('api.unauthenticated'), 'data' => null]);
    }

    public function test_me_returns_json_401_even_without_accept_header(): void
    {
        $this->get('/api/v1/me')->assertUnauthorized()->assertJsonPath('success', false);
    }

    public function test_me_returns_current_user(): void
    {
        $user = User::factory()->create();
        $token = $user->createToken('phone')->plainTextToken;

        $this->withToken($token)->getJson('/api/v1/me')
            ->assertOk()
            ->assertJsonPath('data.id', $user->id)
            ->assertJsonPath('data.email', $user->email);
    }

    public function test_logout_revokes_only_the_current_token(): void
    {
        $user = User::factory()->create();
        $phone = $user->createToken('phone')->plainTextToken;
        $tablet = $user->createToken('tablet')->plainTextToken;

        $this->withToken($phone)->postJson('/api/v1/auth/logout')->assertOk()->assertJsonPath('success', true);

        $this->assertCount(1, $user->fresh()->tokens);
        $this->assertSame('tablet', $user->fresh()->tokens->first()->name);

        // The auth guard caches the resolved user between requests in a test.
        $this->app['auth']->forgetGuards();
        $this->withToken($phone)->getJson('/api/v1/me')->assertUnauthorized();

        $this->app['auth']->forgetGuards();
        $this->withToken($tablet)->getJson('/api/v1/me')->assertOk();
    }

    public function test_user_can_update_profile_and_avatar(): void
    {
        Storage::fake('public');
        $user = User::factory()->create(['name' => 'Old']);

        $this->actingAs($user, 'sanctum')
            ->put('/api/v1/me', [
                'name' => 'New Name',
                'avatar' => UploadedFile::fake()->image('me.jpg', 800, 600),
            ], ['Accept' => 'application/json'])
            ->assertOk()
            ->assertJsonPath('data.name', 'New Name')
            ->assertJsonPath('message', __('api.auth.profile_updated'));

        $user->refresh();
        $this->assertStringStartsWith('avatars/', $user->avatar);
        Storage::disk('public')->assertExists($user->avatar);
        [$width, $height] = getimagesize(Storage::disk('public')->path($user->avatar));
        $this->assertSame([400, 400], [$width, $height]);
    }

    /** App version 1.0.1 can still send and read a language; it must keep working, in English. */
    public function test_messages_follow_the_language_of_the_app(): void
    {
        $this->actingAs(User::factory()->create(), 'sanctum')
            ->withHeader('Accept-Language', 'ur')
            ->putJson('/api/v1/me', ['preferred_language' => 'ur'])
            ->assertOk()
            ->assertJsonPath('message', __('api.auth.profile_updated', locale: 'ur'));
    }
}
