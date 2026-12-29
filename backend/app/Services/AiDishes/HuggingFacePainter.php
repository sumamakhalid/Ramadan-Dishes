<?php

namespace App\Services\AiDishes;

use Illuminate\Http\Client\ConnectionException;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

/**
 * First backup for Cloudflare: has a public Hugging Face Space (Gradio API) draw a picture.
 * A free account only gets a few minutes of drawing time a day, so expect this to run out.
 */
class HuggingFacePainter
{
    private const PAUSE = 'ai-dishes:hugging-face-paused';

    public function isAvailable(): bool
    {
        return (bool) config('services.hugging_face.token');
    }

    /** The picture's bytes, or null when none could be drawn. */
    public function draw(string $prompt): ?string
    {
        if (! $this->isAvailable() || Cache::has(self::PAUSE)) {
            return null;
        }

        $space = config('services.hugging_face.space');
        $url = "https://{$space}/gradio_api/call/infer";
        $request = fn (int $seconds) => Http::withHeaders(['x-hf-authorization' => 'Bearer '.config('services.hugging_face.token')])
            ->connectTimeout(5)->timeout($seconds);

        try {
            // Prompt, seed, random seed, width, height, steps.
            $started = $request(10)->post($url, ['data' => [$prompt, 0, true, 1200, 800, 4]]);
            $id = (string) $started->json('event_id');
            if (! $started->successful() || ! preg_match('/^\w+$/', $id)) {
                return $this->failed("status {$started->status()}");
            }

            // Answers with server-sent events and closes once the picture is ready or has failed.
            $events = $request(25)->get("{$url}/{$id}")->body();
            $picture = preg_match('/^event: complete\s+data: (.+)$/m', $events, $match)
                ? data_get(json_decode($match[1], true), '0.url')
                : null;
            if (! is_string($picture) || ! str_starts_with($picture, "https://{$space}/")) {
                return $this->failed('no picture, probably because the free time is used up');
            }

            $file = $request(10)->get($picture);

            return $file->successful() ? $file->body() : $this->failed("picture status {$file->status()}");
        } catch (ConnectionException) {
            return $this->failed('no connection');
        }
    }

    private function failed(string $reason): null
    {
        // Asking again right away would only make people wait.
        Cache::put(self::PAUSE, true, now()->addMinutes(10));
        Log::warning("AI dishes: Hugging Face drew no picture, {$reason}.");

        return null;
    }
}
