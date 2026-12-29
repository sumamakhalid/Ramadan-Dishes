<?php

namespace App\Services\Assistant;

use App\Models\Dish;
use Illuminate\Support\Collection;
use Illuminate\Support\Str;

/**
 * The published dishes that fit a conversation, as compact text, so the assistant only recommends
 * what the app has. The whole list would not fit in the AI provider's free limits.
 */
class DishCatalogue
{
    public const LIMIT = 25;

    private const QUICK_MINUTES = 30;

    public function toText(string $conversation = '', ?AssistantPreferences $preferences = null): string
    {
        $text = Str::lower($conversation);
        $words = $this->words($text);

        return Dish::query()
            ->published()
            ->with(['categories', 'ingredients'])
            ->orderByDesc('view_count')
            ->orderBy('id')
            ->get()
            ->filter(fn (Dish $dish) => $this->fits($dish, $text, $words, $preferences))
            // Stable, so equally good dishes stay in order of popularity.
            ->sortByDesc(fn (Dish $dish) => $this->score($dish, $text, $words))
            ->take(self::LIMIT)
            ->map(fn (Dish $dish) => $this->line($dish))
            ->implode("\n");
    }

    /** Keeps to someone's countries and diet, unless they ask for another country or dish by name. */
    private function fits(Dish $dish, string $text, Collection $words, ?AssistantPreferences $preferences): bool
    {
        $name = $this->words(Str::lower($dish->name_en));
        if (! $preferences || ($name->isNotEmpty() && $name->diff($words)->isEmpty())) {
            return true;
        }

        return (! $preferences->vegetarian || $dish->is_vegetarian)
            && (! $preferences->cuisines
                || in_array($dish->cuisine, $preferences->cuisines, true)
                || $this->mentionsCuisine($dish, $text));
    }

    private function score(Dish $dish, string $text, Collection $words): int
    {
        $matches = fn (string $value) => $this->words(Str::lower($value))->intersect($words)->count();
        $quick = $dish->totalTime() <= self::QUICK_MINUTES && preg_match('/\b(quick|fast|easy|30|20|15) ?(min|$|\b)/', $text);

        return 5 * $matches($dish->name_en)
            + 3 * $matches($dish->ingredients->pluck('name_en')->implode(' '))
            + 3 * $matches($dish->categories->pluck('name_en')->implode(' '))
            + 3 * $matches(implode(' ', $dish->foods ?? []))
            + ($this->mentionsCuisine($dish, $text) ? 10 : 0)
            + ($quick ? 4 : 0);
    }

    private function mentionsCuisine(Dish $dish, string $text): bool
    {
        return $dish->cuisine && str_contains($text, str_replace('-', ' ', $dish->cuisine));
    }

    /** @return Collection<int, string> singular words, without the ones that say nothing about food */
    private function words(string $text): Collection
    {
        preg_match_all('/[a-z]{3,}/', $text, $found);

        return collect($found[0])
            ->diff(['and', 'the', 'with', 'for', 'have', 'can', 'what', 'make', 'you', 'any'])
            ->map(fn (string $word) => Str::singular($word))
            ->unique()
            ->values();
    }

    private function line(Dish $dish): string
    {
        return implode(' | ', [
            $dish->slug,
            $dish->name_en,
            $dish->cuisine,
            $dish->categories->pluck('name_en')->implode(', '),
            $dish->totalTime().' min',
            $dish->difficulty,
            "spice {$dish->spice_level}/3",
            $dish->is_vegetarian ? 'vegetarian' : 'not vegetarian',
            $dish->ingredients
                ->map(fn ($i) => $i->name_en.($i->pivot->is_optional ? ' (optional)' : ''))
                ->implode(', '),
        ]);
    }
}
