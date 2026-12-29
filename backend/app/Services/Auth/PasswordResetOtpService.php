<?php

namespace App\Services\Auth;

use App\Models\User;
use App\Notifications\PasswordResetOtp;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Password;

/**
 * Issues and checks 6-digit password reset codes.
 *
 * Codes are stored hashed in password_reset_tokens (one row per email),
 * expire after a configurable number of minutes and are invalidated after
 * too many wrong guesses.
 */
class PasswordResetOtpService
{
    private const TABLE = 'password_reset_tokens';

    /**
     * Send a new code if the email belongs to a user. Silently does nothing
     * otherwise, so the endpoint cannot be used to discover accounts.
     */
    public function send(string $email): void
    {
        $user = User::where('email', $email)->first();

        if (! $user) {
            return;
        }

        $config = config('ramadandishes.otp');
        $otp = str_pad((string) random_int(0, 10 ** $config['length'] - 1), $config['length'], '0', STR_PAD_LEFT);

        DB::table(self::TABLE)->updateOrInsert(
            ['email' => $email],
            ['token' => Hash::make($otp), 'attempts' => 0, 'created_at' => now()],
        );

        $user->notify(new PasswordResetOtp($otp, $config['expires_minutes']));
    }

    /**
     * Reset the password when the code is valid.
     *
     * @return string Password broker status (Password::PASSWORD_RESET or Password::INVALID_TOKEN)
     */
    public function reset(string $email, string $otp, string $newPassword): string
    {
        $config = config('ramadandishes.otp');
        $record = DB::table(self::TABLE)->where('email', $email)->first();
        $user = User::where('email', $email)->first();

        if (! $record || ! $user) {
            return Password::INVALID_TOKEN;
        }

        $expired = now()->subMinutes($config['expires_minutes'])->greaterThan($record->created_at);

        if ($expired || $record->attempts >= $config['max_attempts']) {
            DB::table(self::TABLE)->where('email', $email)->delete();

            return Password::INVALID_TOKEN;
        }

        if (! Hash::check($otp, $record->token)) {
            DB::table(self::TABLE)->where('email', $email)->increment('attempts');

            return Password::INVALID_TOKEN;
        }

        DB::transaction(function () use ($user, $email, $newPassword) {
            $user->forceFill(['password' => $newPassword])->save();
            // Sign out every device: whoever knew the old password loses access.
            $user->tokens()->delete();
            DB::table(self::TABLE)->where('email', $email)->delete();
        });

        return Password::PASSWORD_RESET;
    }
}
