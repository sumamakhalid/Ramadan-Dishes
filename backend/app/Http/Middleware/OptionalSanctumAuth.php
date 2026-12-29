<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

/**
 * For public routes: if a valid Sanctum token is sent, resolve the user so
 * $request->user() works (is_favorite, no-repeat random). Invalid or missing
 * tokens simply leave the request as a guest instead of returning 401.
 */
class OptionalSanctumAuth
{
    public function handle(Request $request, Closure $next): Response
    {
        if ($request->bearerToken() && ($user = Auth::guard('sanctum')->user())) {
            Auth::setUser($user);
        }

        return $next($request);
    }
}
