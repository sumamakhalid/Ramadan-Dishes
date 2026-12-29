<?php

namespace App\Services\Assistant;

final readonly class AssistantReply
{
    /**
     * @param  string[]  $dishSlugs  dishes the assistant recommends; not yet checked against the database
     */
    public function __construct(public string $text, public array $dishSlugs = [], public ?AssistantRecipe $recipe = null) {}
}
