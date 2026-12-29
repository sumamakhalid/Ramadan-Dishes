<?php

namespace Tests\Feature\Auth;

use App\Models\User;
use App\Services\Google\GoogleTokenVerifier;
use App\Services\Google\GoogleUser;
use App\Services\Google\InvalidGoogleTokenException;
use App\Services\Google\TokenInfoGoogleTokenVerifier;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class GoogleAuthTest extends TestCase
{
    use RefreshDatabase;

    private function fakeGoogleUser(GoogleUser $googleUser): void
    {
        $this->app->instance(GoogleTokenVerifier::class, new class($googleUser) implements GoogleTokenVerifier
        {
            public function __construct(private GoogleUser $user) {}

            public function verify(string $idToken): GoogleUser
            {
                if ($idToken !== 'valid-token') {
                    throw new InvalidGoogleTokenException('bad token');
                }

                return $this->user;
            }
        });
    }

    public function test_google_login_creates_a_new_user(): void
    {
        $this->fakeGoogleUser(new GoogleUser('google-123', 'new@gmail.com', true, 'New Person', 'https://lh3.googleusercontent.com/a/photo'));

        $this->postJson('/api/v1/auth/google', ['id_token' => 'valid-token'])
            ->assertCreated()
            ->assertJsonPath('data.is_new', true)
            ->assertJsonPath('data.user.email', 'new@gmail.com')
            ->assertJsonPath('data.user.name', 'New Person')
            ->assertJsonPath('data.user.avatar_url', 'https://lh3.googleusercontent.com/a/photo')
            ->assertJsonPath('data.user.has_password', false)
            ->assertJsonMissingPath('data.user.google_id')
            ->assertJsonStructure(['data' => ['token']]);

        $this->assertDatabaseHas('users', ['email' => 'new@gmail.com', 'google_id' => 'google-123', 'password' => null]);
    }

    public function test_google_login_logs_in_existing_google_user(): void
    {
        $user = User::factory()->create(['google_id' => 'google-123', 'email' => 'old@gmail.com']);
        $this->fakeGoogleUser(new GoogleUser('google-123', 'old@gmail.com', true, 'Old'));

        $this->postJson('/api/v1/auth/google', ['id_token' => 'valid-token'])
            ->assertOk()
            ->assertJsonPath('data.is_new', false)
            ->assertJsonPath('data.user.id', $user->id);

        $this->assertSame(1, User::count());
    }

    public function test_google_login_links_existing_email_account(): void
    {
        $user = User::factory()->create(['email' => 'sara@gmail.com', 'google_id' => null]);
        $this->fakeGoogleUser(new GoogleUser('google-999', 'sara@gmail.com', true, 'Sara'));

        $this->postJson('/api/v1/auth/google', ['id_token' => 'valid-token'])
            ->assertOk()
            ->assertJsonPath('data.user.id', $user->id);

        $this->assertSame('google-999', $user->fresh()->google_id);
    }

    public function test_invalid_google_token_is_rejected(): void
    {
        $this->fakeGoogleUser(new GoogleUser('google-123', 'x@gmail.com', true));

        $this->postJson('/api/v1/auth/google', ['id_token' => 'forged'])
            ->assertUnauthorized()
            ->assertJsonPath('success', false);
    }

    public function test_unverified_google_email_is_rejected(): void
    {
        $this->fakeGoogleUser(new GoogleUser('google-123', 'x@gmail.com', false));

        $this->postJson('/api/v1/auth/google', ['id_token' => 'valid-token'])->assertUnprocessable();
        $this->assertSame(0, User::count());
    }

    public function test_tokeninfo_verifier_accepts_any_configured_client_id(): void
    {
        Http::fake(['*' => Http::response([
            'aud' => 'ios-client.apps.googleusercontent.com',
            'iss' => 'https://accounts.google.com',
            'exp' => (string) (time() + 3600),
            'sub' => '42',
            'email' => 'User@Gmail.com',
            'email_verified' => 'true',
            'name' => 'User',
        ])]);

        $verifier = new TokenInfoGoogleTokenVerifier(
            ['web-client.apps.googleusercontent.com', 'ios-client.apps.googleusercontent.com'],
            'https://oauth2.googleapis.com/tokeninfo',
        );

        $user = $verifier->verify('token');
        $this->assertSame('42', $user->id);
        $this->assertSame('user@gmail.com', $user->email);
        $this->assertTrue($user->emailVerified);
    }

    public function test_tokeninfo_verifier_rejects_foreign_audience(): void
    {
        Http::fake(['*' => Http::response([
            'aud' => 'someone-else.apps.googleusercontent.com',
            'iss' => 'accounts.google.com',
            'exp' => (string) (time() + 3600),
            'sub' => '42',
            'email' => 'user@gmail.com',
            'email_verified' => 'true',
        ])]);

        $this->expectException(InvalidGoogleTokenException::class);

        (new TokenInfoGoogleTokenVerifier(['web-client.apps.googleusercontent.com'], 'https://oauth2.googleapis.com/tokeninfo'))
            ->verify('token');
    }
}
