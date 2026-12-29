<?php

namespace App\Services\AiDishes;

/** What someone told the app they like. Used to choose the next dish and not stored. */
final readonly class Taste
{
    /**
     * @param  string[]  $cuisines  at least one
     * @param  string[]  $foods
     * @param  string[]  $styles
     */
    public function __construct(
        public array $cuisines,
        public array $foods = [],
        public array $styles = [],
        public bool $vegetarian = false,
        public ?string $region = null,
    ) {}
}
