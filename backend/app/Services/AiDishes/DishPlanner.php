<?php

namespace App\Services\AiDishes;

use App\Models\Dish;
use Illuminate\Support\Collection;

/** Decides which dish to make next, so every meal has enough and each chosen country gets its share. */
class DishPlanner
{
    /** Category slugs, with how the AI is told about them. */
    public const MEALS = [
        'breakfast' => 'breakfast, something people there really eat in the morning',
        'lunch' => 'lunch',
        'dinner' => 'dinner',
        'snacks' => 'snack, small bite or street food',
        'sweet-dish' => 'sweet dish or dessert',
    ];

    /** Someone's favourite foods decide these. A breakfast or dessert can't always be pasta. */
    private const MAIN_MEALS = ['lunch', 'dinner'];

    private const NOT_MAIN = ['dessert', 'drinks'];

    /** Foods these countries don't really have, so nobody gets an "Italian curry". */
    private const NOT_FROM = ['curry' => ['italian', 'american', 'mexican', 'turkish']];

    /** Null when there are enough dishes for this taste. */
    public function next(Taste $taste): ?DishBrief
    {
        $matching = $this->matching($taste);
        $forMeal = fn (string $meal) => $this->forMeal($matching, $meal, $taste);
        $meal = $this->rarest(array_keys(self::MEALS), fn ($key) => $forMeal($key)->count());
        if ($forMeal($meal)->count() >= config('ramadandishes.ai_dishes.per_meal')) {
            return null;
        }

        // Within the meal first, so that breakfast is not all from one country.
        $cuisine = $this->rarest($taste->cuisines, fn ($key) => $forMeal($meal)->where('cuisine', $key)->count() * 1000
            + $matching->where('cuisine', $key)->count());
        $theirs = $matching->where('cuisine', $cuisine);
        $foods = in_array($meal, self::MAIN_MEALS, true) ? $this->foods($taste, $cuisine) : [];

        return new DishBrief(
            $cuisine,
            $this->rarest($foods, fn ($key) => $theirs->filter(fn (Dish $dish) => in_array($key, $dish->foods ?? []))->count()),
            $meal,
            $taste->styles,
            $taste->vegetarian,
            $taste->region,
            Dish::published()->where('cuisine', $cuisine)->latest('id')->limit(100)->pluck('name_en')->all(),
        );
    }

    /** How many dishes there should be: the same number for every meal. */
    public function target(): int
    {
        return config('ramadandishes.ai_dishes.per_meal') * count(self::MEALS);
    }

    /** How many of those exist. Extra dinners don't make up for a missing breakfast. */
    public function ready(Taste $taste): int
    {
        $matching = $this->matching($taste);

        return collect(self::MEALS)->keys()
            ->sum(fn (string $meal) => min($this->forMeal($matching, $meal, $taste)->count(), config('ramadandishes.ai_dishes.per_meal')));
    }

    /** @param  Collection<int, Dish>  $dishes */
    private function forMeal(Collection $dishes, string $meal, Taste $taste): Collection
    {
        return $dishes->filter(function (Dish $dish) use ($meal, $taste) {
            $foods = in_array($meal, self::MAIN_MEALS, true) ? $this->foods($taste, $dish->cuisine) : [];

            return $dish->categories->contains('slug', $meal)
                && (! $foods || array_intersect($foods, $dish->foods ?? []));
        });
    }

    /** @return Collection<int, Dish> */
    public function matching(Taste $taste): Collection
    {
        return Dish::query()->published()
            ->whereIn('cuisine', $taste->cuisines)
            ->when($taste->vegetarian, fn ($query) => $query->vegetarian())
            ->with('categories')
            ->get();
    }

    /** What lunch and dinner from this country can be. */
    private function foods(Taste $taste, string $cuisine): array
    {
        return array_values(array_filter(
            $taste->foods,
            fn (string $food) => ! in_array($food, self::NOT_MAIN, true)
                && ! in_array($cuisine, self::NOT_FROM[$food] ?? [], true),
        ));
    }

    /** The least used of these, at random among equals. */
    private function rarest(array $keys, callable $count): ?string
    {
        return collect($keys)->shuffle()->sortBy($count)->first();
    }
}
