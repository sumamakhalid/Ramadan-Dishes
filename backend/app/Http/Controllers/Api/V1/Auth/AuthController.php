<?php

namespace App\Http\Controllers\Api\V1\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use App\Http\Requests\Auth\RegisterRequest;
use App\Models\User;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    use IssuesTokens;

    public function register(RegisterRequest $request): JsonResponse
    {
        $user = User::create([
            'name' => $request->validated('name'),
            'email' => $request->validated('email'),
            'password' => $request->validated('password'),
        ]);

        return $this->tokenResponse($user, $request, __('api.auth.registered'), 201);
    }

    public function login(LoginRequest $request): JsonResponse
    {
        $user = User::where('email', $request->validated('email'))->first();

        // Google-only accounts have no password and cannot log in this way.
        // Unknown email and wrong password share one message to avoid account enumeration.
        // 422 (not 401) so the app shows a form error instead of treating it as an expired session.
        if (! $user || ! $user->password || ! Hash::check($request->validated('password'), $user->password)) {
            throw ValidationException::withMessages(['email' => __('auth.failed')]);
        }

        return $this->tokenResponse($user, $request, __('api.auth.logged_in'));
    }

    public function logout(Request $request): JsonResponse
    {
        // Revoke only the token used for this request; other devices stay signed in.
        $request->user()->currentAccessToken()->delete();

        return ApiResponse::success(null, __('api.auth.logged_out'));
    }
}
