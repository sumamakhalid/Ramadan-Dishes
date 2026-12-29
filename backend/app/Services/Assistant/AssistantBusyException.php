<?php

namespace App\Services\Assistant;

/** The AI provider's limit is reached: for a moment, or for the rest of the day. */
class AssistantBusyException extends AssistantUnavailableException
{
    public function __construct(public readonly bool $untilTomorrow = false)
    {
        parent::__construct('The AI provider limit is reached.');
    }
}
