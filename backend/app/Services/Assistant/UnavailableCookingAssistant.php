<?php

namespace App\Services\Assistant;

/** Used while no AI provider is configured. */
class UnavailableCookingAssistant implements CookingAssistant
{
    public function reply(array $messages, ?AssistantPreferences $preferences = null): AssistantReply
    {
        throw new AssistantUnavailableException('No AI provider is configured.');
    }
}
