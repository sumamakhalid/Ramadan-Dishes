<?php

namespace App\Services\Assistant;

use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\Response;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

/** Asks an open AI model on Groq (https://console.groq.com/docs) for an answer in a fixed JSON shape. */
class GroqClient
{
    /** A longer wait than this means the daily limit is used up. */
    private const SHORT_WAIT_SECONDS = 120;

    /**
     * Groq limits each model separately, so when one is used up, fails or gives an
     * answer that $read rejects, the next one answers.
     *
     * @template T
     *
     * @param  callable(array): T  $read  throws AssistantUnavailableException for an unusable answer
     * @return T
     *
     * @throws AssistantUnavailableException
     */
    public function answer(array $messages, array $schema, int $maxTokens, string $purpose, callable $read): mixed
    {
        $body = [
            'messages' => $messages,
            'reasoning_effort' => 'low',
            'include_reasoning' => false,
            'max_completion_tokens' => $maxTokens,
            'response_format' => ['type' => 'json_schema', 'json_schema' => [
                'name' => 'answer', 'strict' => true, 'schema' => $schema,
            ]],
        ];
        $problems = [];

        foreach (config('ramadandishes.assistant.models') as $model) {
            try {
                return $read($this->content($this->send(['model' => $model, ...$body])));
            } catch (AssistantUnavailableException $problem) {
                $problems[] = $problem;
                Log::warning("{$purpose}: {$model} did not answer. {$problem->getMessage()}");
            }
        }

        // Being busy for a moment is the most hopeful outcome, so that is what people hear first.
        $busy = collect($problems)->whereInstanceOf(AssistantBusyException::class)->sortBy('untilTomorrow');

        throw $busy->first() ?? $problems[0] ?? new AssistantUnavailableException('No AI model is configured.');
    }

    /** Strict schemas need every property to be required. */
    public static function object(array $properties): array
    {
        return [
            'type' => 'object',
            'properties' => $properties,
            'required' => array_keys($properties),
            'additionalProperties' => false,
        ];
    }

    private function send(array $body): Response
    {
        try {
            return Http::withToken(config('services.groq.key'))
                ->acceptJson()
                ->connectTimeout(5)
                // Short enough that all models can be tried before the app stops waiting.
                ->timeout(20)
                ->post(config('services.groq.url'), $body);
        } catch (ConnectionException) {
            throw new AssistantUnavailableException('Groq could not be reached.');
        }
    }

    private function content(Response $response): array
    {
        if ($response->status() === 429) {
            throw new AssistantBusyException((int) $response->header('retry-after') > self::SHORT_WAIT_SECONDS);
        }
        $text = $response->json('choices.0.message.content');
        if ($response->json('error.code') === 'json_validate_failed') {
            // Groq refuses the whole answer over one wrong or missing field, but sends it along.
            // $read checks every answer itself, so most of these are still good.
            $text = $response->json('error.failed_generation');
        } elseif ($response->failed()) {
            // Only the status and code: the body can repeat what someone wrote.
            $code = Str::limit((string) $response->json('error.code'), 60);

            throw new AssistantUnavailableException("Groq answered with status {$response->status()} {$code}.");
        }

        $answer = json_decode((string) $text, true);

        return is_array($answer) ? $answer : throw new AssistantUnavailableException('Groq gave no usable answer.');
    }
}
