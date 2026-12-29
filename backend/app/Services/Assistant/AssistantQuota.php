<?php

namespace App\Services\Assistant;

use App\Models\User;
use Illuminate\Cache\RateLimiter;
use Illuminate\Support\Facades\Cache;

/**
 * Daily question limits, so nobody uses up the AI provider's allowance.
 *
 * Counted in the database: the live server's file cache is wiped on each restart.
 */
class AssistantQuota
{
    private const TOTAL_KEY = 'assistant:total';

    private RateLimiter $limiter;

    public function __construct()
    {
        $this->limiter = new RateLimiter(Cache::store(config('ramadandishes.assistant.limit_store')));
    }

    public function userLimitReached(User $user): bool
    {
        return $this->limiter->tooManyAttempts($this->userKey($user), config('ramadandishes.assistant.daily_per_user'));
    }

    public function totalLimitReached(): bool
    {
        return $this->limiter->tooManyAttempts($this->totalKey(), config('ramadandishes.assistant.daily_total'));
    }

    public function use(User $user): void
    {
        $this->limiter->hit($this->userKey($user), $this->secondsLeftToday());
        $this->limiter->hit($this->totalKey(), $this->secondsLeftToday());
    }

    /** Gives a question back when it could not be answered. */
    public function refund(User $user): void
    {
        $this->limiter->decrement($this->userKey($user), $this->secondsLeftToday());
        $this->limiter->decrement($this->totalKey(), $this->secondsLeftToday());
    }

    public function remaining(User $user): int
    {
        return max(0, $this->limiter->remaining($this->userKey($user), config('ramadandishes.assistant.daily_per_user')));
    }

    private function userKey(User $user): string
    {
        return "assistant:user:{$user->id}:".today()->toDateString();
    }

    private function totalKey(): string
    {
        return self::TOTAL_KEY.':'.today()->toDateString();
    }

    private function secondsLeftToday(): int
    {
        return max(60, (int) now()->diffInSeconds(now()->endOfDay()));
    }
}
