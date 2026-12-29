<?php

namespace Tests\Feature\Auth;

use App\Models\Dish;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class DeleteAccountTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_can_delete_their_account_and_its_data_from_the_app(): void
    {
        Storage::fake('public');
        Storage::disk('public')->put('avatars/me.jpg', 'photo');
        $user = User::factory()->create(['avatar' => 'avatars/me.jpg']);
        $user->favoriteDishes()->attach(Dish::factory()->create());
        DB::table('password_reset_tokens')->insert(['email' => $user->email, 'token' => 'x', 'created_at' => now()]);
        $token = $user->createToken('phone')->plainTextToken;

        $this->withToken($token)->deleteJson('/api/v1/me')
            ->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('message', __('api.auth.account_deleted'));

        $this->assertModelMissing($user);
        $this->assertDatabaseCount('favorites', 0);
        $this->assertDatabaseCount('personal_access_tokens', 0);
        $this->assertDatabaseCount('password_reset_tokens', 0);
        Storage::disk('public')->assertMissing('avatars/me.jpg');

        $this->app['auth']->forgetGuards();
        $this->withToken($token)->getJson('/api/v1/me')->assertUnauthorized();
    }

    public function test_deleting_an_account_requires_authentication(): void
    {
        $this->deleteJson('/api/v1/me')->assertUnauthorized();
    }

    public function test_admin_account_cannot_be_deleted_from_the_app(): void
    {
        $admin = User::factory()->admin()->create();

        $this->actingAs($admin, 'sanctum')->deleteJson('/api/v1/me')
            ->assertForbidden()
            ->assertJsonPath('success', false);

        $this->assertModelExists($admin);
    }

    public function test_user_can_delete_their_account_on_the_web_page(): void
    {
        $user = User::factory()->create(['email' => 'cook@example.com']);

        $this->get('/account/delete')->assertOk()->assertSee('Delete your account');

        $this->post('/account/delete', ['email' => ' Cook@Example.com ', 'password' => 'password'])
            ->assertRedirect('/account/delete')
            ->assertSessionHas('deleted', true);

        $this->assertModelMissing($user);
    }

    public function test_web_page_rejects_a_wrong_password_without_deleting(): void
    {
        $user = User::factory()->create(['email' => 'cook@example.com']);

        $this->from('/account/delete')
            ->post('/account/delete', ['email' => 'cook@example.com', 'password' => 'wrong'])
            ->assertRedirect('/account/delete')
            ->assertSessionHasErrors('email');

        $this->assertModelExists($user);
    }

    public function test_privacy_policy_page_is_public_and_links_to_account_deletion(): void
    {
        $this->get('/privacy')
            ->assertOk()
            ->assertSee('Privacy policy')
            ->assertSee(route('account.delete'), false);
    }
}
