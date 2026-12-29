<?php

namespace App\Services\Content;

use App\Models\Dish;
use App\Models\RecentlyShown;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;

/**
 * Picks a random published dish, avoiding ones the user saw recently.
 */
class RandomDishService
{
    /** How many recent dishes a logged-in user should not see again. */
    public const EXCLUDE_RECENT = 10;

    /** How many recently shown rows to keep per user. */
    public const KEEP_HISTORY = 20;

    /**
     * @param  array{category?: ?string, vegetarian?: bool, max_time?: ?int}  $filters
     * @param  int[]  $guestExclude  IDs sent by guest clients (ignored for logged-in users)
     * @return int|null The picked dish ID; callers load it with whatever relations they need.
     */
    public function pick(array $filters, ?User $user, array $guestExclude = []): ?int
    {
        $exclude = $user ? $this->recentDishIds($user) : $guestExclude;

        $dishId = $this->pickFrom($this->filtered($filters), $exclude);

        // Everything matching the filters was shown recently: allow repeats rather than fail.
        if (! $dishId && $exclude !== []) {
            $dishId = $this->pickFrom($this->filtered($filters), []);
        }

        if ($dishId && $user) {
            $this->remember($user, $dishId);
        }

        return $dishId;
    }

    /** @return int[] */
    public function recentDishIds(User $user): array
    {
        return $user->recentlyShown()
            ->latest('shown_at')
            ->latest('id')
            ->limit(self::EXCLUDE_RECENT)
            ->pluck('dish_id')
            ->all();
    }

    private function filtered(array $filters): Builder
    {
        return Dish::query()
            ->published()
            ->when($filters['category'] ?? null, fn (Builder $q, string $slug) => $q->inCategory($slug))
            ->when($filters['vegetarian'] ?? false, fn (Builder $q) => $q->vegetarian())
            ->when($filters['max_time'] ?? null, fn (Builder $q, int $minutes) => $q->maxTime($minutes));
    }

    private function pickFrom(Builder $query, array $exclude): ?int
    {
        // Select only the ID so ORDER BY RANDOM() sorts a narrow column.
        $id = $query
            ->when($exclude !== [], fn (Builder $q) => $q->whereKeyNot($exclude))
            ->inRandomOrder()
            ->value('dishes.id');

        return $id ? (int) $id : null;
    }

    private function remember(User $user, int $dishId): void
    {
        RecentlyShown::create(['user_id' => $user->id, 'dish_id' => $dishId, 'shown_at' => now()]);

        $keep = $user->recentlyShown()
            ->latest('shown_at')
            ->latest('id')
            ->limit(self::KEEP_HISTORY)
            ->pluck('id');

        $user->recentlyShown()->whereNotIn('id', $keep)->delete();
    }
}
