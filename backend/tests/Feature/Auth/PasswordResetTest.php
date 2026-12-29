<?php

namespace Tests\Feature\Auth;

use App\Models\User;
use App\Notifications\PasswordResetOtp;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Notification;
use Tests\TestCase;

class PasswordResetTest extends TestCase
{
    use RefreshDatabase;

    private User $user;

    protected function setUp(): void
    {
        parent::setUp();
        Notification::fake();
        $this->user = User::factory()->create(['email' => 'sara@example.com', 'password' => 'old-pass1']);
    }

    /** Request a code and return the OTP captured from the notification. */
    private function requestOtp(): string
    {
        $this->postJson('/api/v1/auth/forgot-password', ['email' => 'sara@example.com'])
            ->assertOk()
            ->assertJsonPath('success', true);

        $otp = null;
        Notification::assertSentTo($this->user, PasswordResetOtp::class, function (PasswordResetOtp $n) use (&$otp) {
            $otp = $n->otp;

            return true;
        });

        return $otp;
    }

    private function reset(string $otp)
    {
        return $this->postJson('/api/v1/auth/reset-password', [
            'email' => 'sara@example.com',
            'otp' => $otp,
            'password' => 'new-pass1',
            'password_confirmation' => 'new-pass1',
        ]);
    }

    public function test_otp_is_six_digits_and_stored_hashed(): void
    {
        $otp = $this->requestOtp();

        $this->assertMatchesRegularExpression('/^\d{6}$/', $otp);
        $stored = \DB::table('password_reset_tokens')->where('email', 'sara@example.com')->value('token');
        $this->assertNotSame($otp, $stored);
        $this->assertTrue(Hash::check($otp, $stored));
    }

    public function test_unknown_email_gets_same_response_and_no_mail(): void
    {
        $this->postJson('/api/v1/auth/forgot-password', ['email' => 'ghost@example.com'])
            ->assertOk()
            ->assertJsonPath('message', __('passwords.sent'));

        Notification::assertNothingSent();
    }

    public function test_password_can_be_reset_with_valid_otp(): void
    {
        $this->user->createToken('phone');
        $otp = $this->requestOtp();

        $this->reset($otp)->assertOk()->assertJsonPath('success', true);

        $this->assertTrue(Hash::check('new-pass1', $this->user->fresh()->password));
        $this->assertCount(0, $this->user->fresh()->tokens, 'Existing sessions should be revoked');
        $this->assertDatabaseMissing('password_reset_tokens', ['email' => 'sara@example.com']);

        $this->postJson('/api/v1/auth/login', ['email' => 'sara@example.com', 'password' => 'new-pass1'])->assertOk();
    }

    public function test_expired_otp_is_rejected(): void
    {
        $otp = $this->requestOtp();

        $this->travel(16)->minutes();

        $this->reset($otp)->assertUnprocessable()->assertJsonValidationErrors(['otp'], 'data.errors');
        $this->assertTrue(Hash::check('old-pass1', $this->user->fresh()->password));
    }

    public function test_wrong_otp_is_rejected(): void
    {
        $otp = $this->requestOtp();
        $wrong = $otp === '000000' ? '111111' : '000000';

        $this->reset($wrong)->assertUnprocessable()->assertJsonValidationErrors(['otp'], 'data.errors');
        $this->assertTrue(Hash::check('old-pass1', $this->user->fresh()->password));
    }

    public function test_otp_is_invalidated_after_too_many_wrong_attempts(): void
    {
        $otp = $this->requestOtp();
        $wrong = $otp === '000000' ? '111111' : '000000';

        for ($i = 0; $i < 5; $i++) {
            $this->reset($wrong)->assertUnprocessable();
        }

        // Even the correct code no longer works.
        $this->reset($otp)->assertUnprocessable();
    }
}
