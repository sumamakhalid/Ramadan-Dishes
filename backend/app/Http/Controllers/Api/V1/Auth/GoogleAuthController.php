<?php

namespace App\Http\Controllers\Api\V1\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\GoogleLoginRequest;
use App\Models\User;
use App\Services\Google\GoogleTokenVerifier;
use App\Services\Google\GoogleUser;
use App\Services\Google\InvalidGoogleTokenException;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Log;

class GoogleAuthController extends Controller
{
    use IssuesTokens;

    public function __invoke(GoogleLoginRequest $request, GoogleTokenVerifier $verifier): JsonResponse
    {
        try {
            $google = $verifier->verify($request->validated('id_token'));
        } catch (InvalidGoogleTokenException $e) {
            Log::info('Google sign-in rejected', ['reason' => $e->getMessage()]);

            return ApiResponse::error(__('api.auth.google_invalid'), 401);
        }

        // Linking by email is only safe when Google has verified the address.
        if (! $google->emailVerified) {
            return ApiResponse::error(__('api.auth.google_email_unverified'), 422);
        }

        $user = $this->findOrCreateUser($google);

        if (! $user) {
            return ApiResponse::error(__('api.auth.google_invalid'), 401);
        }

        $isNew = $user->wasRecentlyCreated;

        return $this->tokenResponse(
            $user,
            $request,
            __($isNew ? 'api.auth.registered' : 'api.auth.logged_in'),
            $isNew ? 201 : 200,
        );
    }

    /**
     * Match by google_id first, then link an existing email/password account,
     * otherwise create a new user. Returns null if the email is already linked
     * to a different Google account.
     */
    private function findOrCreateUser(GoogleUser $google): ?User
    {
        $user = User::where('google_id', $google->id)->first();

        if ($user) {
            return $user;
        }

        $user = User::where('email', $google->email)->first();

        if ($user) {
            if ($user->google_id !== null) {
                return null;
            }

            $user->google_id = $google->id;
            $user->avatar ??= $google->avatar;
            $user->email_verified_at ??= now();
            $user->save();

            return $user;
        }

        $user = new User([
            'name' => $google->name ?: strstr($google->email, '@', true),
            'email' => $google->email,
            'google_id' => $google->id,
            'avatar' => $google->avatar,
        ]);
        $user->email_verified_at = now();
        $user->save();

        return $user;
    }
}
