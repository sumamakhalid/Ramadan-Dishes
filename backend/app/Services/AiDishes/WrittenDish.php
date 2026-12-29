<?php

namespace App\Services\AiDishes;

use App\Models\Dish;
use App\Services\Assistant\AssistantUnavailableException;
use Illuminate\Support\Str;

/** A checked recipe from the AI, ready to be saved. */
final readonly class WrittenDish
{
    /** Never used in the app's recipes. "Beef pepperoni" or "wine vinegar" is fine. */
    private const NOT_ALLOWED = '/(?<!beef )(?<!turkey )(?<!chicken )(?<!lamb )\b(pork|bacon|ham|lard|prosciutto|pancetta|pepperoni|salami|chorizo|guanciale)\b|\b(wine|beer|rum|vodka|whisk(e)?y|brandy|sake|mirin|liqueur|bourbon|tequila|marsala)\b(?! vinegar)/i';

    private const NOT_VEGETARIAN = '/\b(meat|beef|mutton|lamb|veal|chicken|turkey|duck|fish|salmon|tuna|cod|anchov(y|ies)|prawns?|shrimps?|crab|lobster|squid|clams?|mussels?|oysters?|keema|qeema|mince(d meat)?|sausages?|gelatine?|bonito|dashi)\b/i';

    /**
     * @param  array<int, array{name: string, amount: string}>  $ingredients
     * @param  string[]  $steps
     */
    private function __construct(
        public string $name,
        public string $description,
        public int $servings,
        public int $prepTime,
        public int $cookTime,
        public string $difficulty,
        public int $spiceLevel,
        public bool $vegetarian,
        public array $foods,
        public array $meals,
        public array $ingredients,
        public array $steps,
        public string $look,
    ) {}

    /**
     * "Garlic, thinly sliced" is garlic; the rest belongs to the amount.
     *
     * @return array{name: string, amount: string}|null
     */
    public static function ingredient(string $name, string $amount): ?array
    {
        [$name, $detail] = [...explode(',', $name, 2), ''];
        $name = Str::limit(trim($name), 60, '');

        return Str::slug($name) === '' ? null : [
            'name' => $name,
            'amount' => Str::limit(implode(', ', array_filter([trim($amount), trim($detail)])), 80, ''),
        ];
    }

    /** @throws AssistantUnavailableException when nobody should cook or see this */
    public static function from(array $data, DishBrief $brief): self
    {
        // The AI likes special hyphens and spaces, which would end up in web addresses.
        array_walk_recursive($data, function (&$value) {
            $value = is_string($value) ? strtr($value, ["\u{2010}" => '-', "\u{2011}" => '-', "\u{00A0}" => ' ', "\u{202F}" => ' ']) : $value;
        });

        $text = fn (string $key, int $max) => Str::limit(is_string($data[$key] ?? null) ? trim($data[$key]) : '', $max, '');
        $number = fn (string $key, int $min, int $max) => max($min, min($max, (int) ($data[$key] ?? 0)));
        $known = fn (string $key, array $allowed, ?string $wanted) => array_values(array_unique(array_filter(
            [$wanted, ...array_intersect(array_filter((array) ($data[$key] ?? []), 'is_string'), $allowed)],
        )));

        $ingredients = [];
        foreach ((array) ($data['ingredients'] ?? []) as $item) {
            $ingredients[] = is_array($item) && is_string($item['name'] ?? null)
                ? self::ingredient($item['name'], (string) ($item['amount'] ?? ''))
                : null;
        }
        $ingredients = array_values(array_filter($ingredients));
        $steps = array_values(array_filter(array_map(
            fn ($step) => is_string($step) ? trim($step) : '',
            (array) ($data['steps'] ?? []),
        )));

        $dish = new self(
            $text('name', 80),
            $text('description', 300),
            $number('servings', 1, 12),
            $number('prep_minutes', 0, 600),
            $number('cook_minutes', 0, 600),
            in_array($data['difficulty'] ?? null, Dish::DIFFICULTIES, true) ? $data['difficulty'] : 'medium',
            $number('spice_level', 0, 3),
            ($data['is_vegetarian'] ?? false) === true
                && ! preg_match(self::NOT_VEGETARIAN, implode(', ', array_column($ingredients, 'name'))),
            $known('foods', array_keys(Dish::FOODS), $brief->food),
            // Only the meal it was made for, so every meal gets dishes of its own.
            [$brief->meal],
            $ingredients,
            $steps,
            $text('look', 400),
        );

        $all = implode("\n", [$dish->name, $dish->description, ...array_column($ingredients, 'name'), ...array_column($ingredients, 'amount'), ...$steps]);
        $problem = match (true) {
            $dish->name === '' || Str::slug($dish->name) === '' => 'no name',
            count($ingredients) < 2 || count($steps) < 2 => 'not complete',
            $dish->prepTime + $dish->cookTime < 1 => 'no time',
            (bool) preg_match(self::NOT_ALLOWED, $all) => 'pork or alcohol',
            (bool) preg_match('/sashimi|\braw (fish|tuna|salmon|meat|beef|chicken|eggs?|egg yolks?|shrimp|prawns?)\b/i', $all) => 'raw',
            $brief->vegetarian && ! $dish->vegetarian => 'not vegetarian',
            in_array(Str::slug($dish->name), array_map(Str::slug(...), $brief->avoid), true) => 'exists already',
            default => null,
        };

        return $problem ? throw new AssistantUnavailableException("The new dish was not usable: {$problem}.") : $dish;
    }
}
