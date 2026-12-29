<?php

namespace App\Services\AiDishes;

use App\Models\Dish;
use App\Services\Assistant\AssistantUnavailableException;
use App\Services\Assistant\GroqClient;

/** Has the AI write the recipe for one dish. */
class DishWriter
{
    private const INSTRUCTIONS = <<<'TXT'
        You write recipes for Ramadan Dishes, a home cooking app. Write one real, well-known dish that matches the request.

        - It must be a famous dish that people from that country really cook, under its usual name, such as "Margherita Pizza". Never invent or mix dishes, and never add words such as "vegetarian" or "with spinach" to a name.
        - Use the ingredients and method of the traditional recipe, also when someone lives elsewhere. For example, no coriander in Italian food, no paneer in Mexican food, and olive oil where the original uses it.
        - Never repeat or slightly change a dish from the EXISTING list.
        - No pork, alcohol or anything made from them, not even as an option or in a note. That includes mirin, sake, wine, Shaoxing or rice wine (rice vinegar is fine), bacon, ham, lard and chorizo. Leave them out or choose another dish, and never mention them.
        - Nothing raw or undercooked that can make people ill: no raw fish, meat, shellfish or eggs. Choose a version that is fully cooked, or another dish.
        - Vegetarian means no meat, chicken, fish, seafood, gelatine or stock made from them. Eggs and dairy are fine.
        - 4 to 14 ingredients with exact amounts in cups, spoons, grams or pieces. Name each ingredient simply, such as "Onion" or "Olive oil", without a comma or details. Put details in the amount, such as "2 cloves, thinly sliced". List each ingredient once.
        - 4 to 9 short, clear steps in order, with times and heat. Use every ingredient. Say how to tell that meat, chicken, fish or eggs are safely cooked. Eggs are done when the white and yolk are firm, never runny. Do not number the steps.
        - Times are honest totals in minutes. spice_level is 0 for not spicy to 3 for very hot.
        - description is one appetising sentence of at most 25 words.
        - foods holds only the kinds that truly describe the dish, usually one, and only from this list: FOODS. Leave it empty when none fits. Curry means a spiced curry, not any dish with sauce.
        - look describes the finished, plated dish for a photographer: its colours, shape, texture, garnish and plate, in at most 40 words, without people or text.
        - Simple, plain English without markdown.
        TXT;

    private const STYLES = [
        'quick' => 'ready in 30 minutes or less', 'spicy' => 'spicy', 'mild' => 'mild, not spicy',
    ];

    public function __construct(private GroqClient $groq) {}

    /** @throws AssistantUnavailableException */
    public function write(DishBrief $brief): WrittenDish
    {
        $strings = ['type' => 'array', 'items' => ['type' => 'string']];

        return $this->groq->answer(
            [
                ['role' => 'system', 'content' => str_replace('FOODS', implode(', ', array_keys(Dish::FOODS)), self::INSTRUCTIONS)],
                ['role' => 'user', 'content' => $this->request($brief)],
            ],
            GroqClient::object([
                'name' => ['type' => 'string'],
                'description' => ['type' => 'string'],
                'servings' => ['type' => 'integer'],
                'prep_minutes' => ['type' => 'integer'],
                'cook_minutes' => ['type' => 'integer'],
                'difficulty' => ['type' => 'string', 'enum' => Dish::DIFFICULTIES],
                'spice_level' => ['type' => 'integer'],
                'is_vegetarian' => ['type' => 'boolean'],
                'foods' => $strings,
                'ingredients' => ['type' => 'array', 'items' => GroqClient::object([
                    'name' => ['type' => 'string'], 'amount' => ['type' => 'string'],
                ])],
                'steps' => $strings,
                'look' => ['type' => 'string'],
            ]),
            2500,
            'AI dishes',
            fn (array $answer) => WrittenDish::from($answer, $brief),
        );
    }

    private function request(DishBrief $brief): string
    {
        // Spicy and mild together say nothing.
        $styles = count(array_intersect(['spicy', 'mild'], $brief->styles)) === 2
            ? array_diff($brief->styles, ['spicy', 'mild'])
            : $brief->styles;

        return implode("\n", array_filter([
            'Country: '.Dish::CUISINES[$brief->cuisine],
            $brief->food ? 'Kind of food: '.Dish::FOODS[$brief->food] : null,
            'Meal: '.DishPlanner::MEALS[$brief->meal],
            $styles ? 'If it suits the dish: '.implode(', ', array_map(fn ($style) => self::STYLES[$style], $styles)) : null,
            $brief->vegetarian ? 'It must be vegetarian.' : null,
            $brief->region ? "They live in: {$brief->region}. Between equally famous dishes, choose one whose ingredients are easy to buy there." : null,
            'EXISTING: '.($brief->avoid ? implode(', ', $brief->avoid) : 'none'),
        ]));
    }
}
