<?php

namespace App\Http\Controllers\Api\V1\Auth;

use App\Http\Resources\UserResource;
use App\Models\User;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

trait IssuesTokens
{
    /**
     * Create a Sanctum token for the user and return { user, token, token_type }.
     */
    protected function tokenResponse(User $user, Request $request, string $message, int $status = 200): JsonResponse
    {
        $token = $user->createToken($request->input('device_name', 'mobile'))->plainTextToken;

        return ApiResponse::success([
            'user' => (new UserResource($user))->resolve($request),
            'token' => $token,
            'token_type' => 'Bearer',
            // Lets the app ask its first questions only after an account is created.
            'is_new' => $user->wasRecentlyCreated,
        ], $message, $status);
    }
}
