<?php

namespace App\Services\AiDishes;

use Illuminate\Http\Client\ConnectionException;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

/**
 * Last backup: draws on Pollinations, which is paid from prepaid or earned credit.
 * It stops by itself when the credit is used up.
 */
class PollinationsPainter
{
    private const PAUSE = 'ai-dishes:pollinations-paused';

    public function isAvailable(): bool
    {
        return (bool) config('services.pollinations.key');
    }

    /** The picture's bytes, or null when none could be drawn. */
    public function draw(string $prompt): ?string
    {
        if (! $this->isAvailable() || Cache::has(self::PAUSE)) {
            return null;
        }

        try {
            $response = Http::withToken(config('services.pollinations.key'))
                ->acceptJson()->connectTimeout(5)->timeout(25)
                ->post('https://gen.pollinations.ai/v1/images/generations', [
                    'model' => config('services.pollinations.image_model'),
                    'prompt' => $prompt,
                    'size' => '1200x800',
                    'seed' => random_int(1, 2_000_000_000),
                    'response_format' => 'b64_json',
                ]);
        } catch (ConnectionException) {
            return $this->failed('no connection');
        }

        $picture = $response->successful() ? base64_decode((string) $response->json('data.0.b64_json'), true) : false;

        return $picture ?: $this->failed("status {$response->status()}, code {$response->json('error.code')}");
    }

    private function failed(string $reason): null
    {
        // Asking again right away would only make people wait.
        Cache::put(self::PAUSE, true, now()->addMinutes(10));
        Log::warning("AI dishes: Pollinations drew no picture, {$reason}.");

        return null;
    }
}
