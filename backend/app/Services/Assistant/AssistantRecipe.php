<?php

namespace App\Services\Assistant;

/** A recipe the AI wrote for one chat, for something the app has no dish for. It is stored only if that person saves it. */
final readonly class AssistantRecipe
{
    /**
     * @param  array<int, array{amount: string, name: string}>  $ingredients
     * @param  string[]  $steps
     */
    private function __construct(
        public string $name,
        public int $servings,
        public int $minutes,
        public array $ingredients,
        public array $steps,
    ) {}

    /** "Wash your hands after touching raw chicken" is fine; eating something raw is not. */
    public function isRaw(): bool
    {
        $eaten = implode("\n", [$this->name, ...array_map(fn ($item) => implode(' ', $item), $this->ingredients)]);

        return preg_match('/sashimi|\b(sushi|sashimi)[- ]grade\b|\braw (fish|seafood|tuna|salmon|meat|beef|eggs?|egg yolks?|shrimps?|prawns?)\b/iu', $eaten)
            || preg_match('/sashimi|\bsushi[- ]grade\b|\braw (fish|seafood|tuna|salmon)\b/iu', implode("\n", $this->steps));
    }

    /** Null unless it is complete enough to cook from. */
    public static function from(mixed $data): ?self
    {
        if (! is_array($data)) {
            return null;
        }

        $text = fn (mixed $value) => is_string($value) ? trim($value) : '';
        $name = $text($data['name'] ?? null);
        $servings = (int) ($data['servings'] ?? 0);
        $minutes = (int) ($data['minutes'] ?? 0);
        $ingredients = collect(is_array($data['ingredients'] ?? null) ? $data['ingredients'] : [])
            ->filter(fn ($item) => is_array($item) && $text($item['name'] ?? null) !== '')
            ->map(fn ($item) => ['amount' => $text($item['amount'] ?? null), 'name' => $text($item['name'])])
            ->values()->all();
        $steps = collect(is_array($data['steps'] ?? null) ? $data['steps'] : [])->map($text)->filter()->values()->all();

        return $name !== '' && $servings > 0 && $minutes > 0 && $ingredients && $steps
            ? new self($name, $servings, $minutes, $ingredients, $steps)
            : null;
    }
}
