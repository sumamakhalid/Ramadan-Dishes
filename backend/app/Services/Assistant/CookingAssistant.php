<?php

namespace App\Services\Assistant;

interface CookingAssistant
{
    /**
     * Answers the last message of a conversation.
     *
     * @param  array<int, array{role: 'user'|'assistant', content: string}>  $messages  alternating, starting and ending with the user
     *
     * @throws AssistantUnavailableException
     */
    public function reply(array $messages, ?AssistantPreferences $preferences = null): AssistantReply;
}
