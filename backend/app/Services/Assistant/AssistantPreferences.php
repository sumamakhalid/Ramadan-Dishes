<?php

namespace App\Services\Assistant;

/** What someone told the app they eat. Sent along with a question and not stored. */
final readonly class AssistantPreferences
{
    /** @param  string[]  $cuisines */
    public function __construct(public array $cuisines = [], public bool $vegetarian = false) {}
}
