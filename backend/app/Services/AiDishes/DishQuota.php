<?php

namespace App\Services\AiDishes;

use Illuminate\Cache\RateLimiter;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;

/** Keeps the dishes and pictures made in a day within the AI services' allowance. */
class DishQuota
{
    private RateLimiter $limiter;

    public function __construct()
    {
        // In the database, because the live server's file cache is wiped on each restart.
        $this->limiter = new RateLimiter(Cache::store(config('ramadandishes.assistant.limit_store')));
    }

    public function isReached(Request $request): bool
    {
        return $this->limiter->tooManyAttempts($this->person($request), config('ramadandishes.ai_dishes.daily_per_person'))
            || $this->limiter->tooManyAttempts($this->total(), config('ramadandishes.ai_dishes.daily_total'));
    }

    public function use(Request $request): void
    {
        $this->limiter->hit($this->person($request), $this->secondsLeft());
        $this->limiter->hit($this->total(), $this->secondsLeft());
    }

    public function refund(Request $request): void
    {
        $this->limiter->decrement($this->person($request), $this->secondsLeft());
        $this->limiter->decrement($this->total(), $this->secondsLeft());
    }

    private function person(Request $request): string
    {
        $who = $request->user()?->id ?? hash_hmac('sha256', (string) $request->ip(), config('app.key'));

        return "ai-dishes:{$who}:".today()->toDateString();
    }

    private function total(): string
    {
        return 'ai-dishes:total:'.today()->toDateString();
    }

    private function secondsLeft(): int
    {
        return max(60, (int) now()->diffInSeconds(now()->endOfDay()));
    }
}
