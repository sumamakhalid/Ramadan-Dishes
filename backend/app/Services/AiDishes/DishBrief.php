<?php

namespace App\Services\AiDishes;

/** The one dish that is missing most for someone's taste. */
final readonly class DishBrief
{
    /** @param  string[]  $avoid  names of dishes that exist already */
    public function __construct(
        public string $cuisine,
        public ?string $food,
        public string $meal,
        public array $styles,
        public bool $vegetarian,
        public ?string $region,
        public array $avoid,
    ) {}
}
