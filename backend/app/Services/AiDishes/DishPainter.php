<?php

namespace App\Services\AiDishes;

use App\Models\Dish;
use App\Services\DishImageService;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Throwable;

/** Has an AI model draw a dish: on Cloudflare Workers AI, then Hugging Face, then Pollinations, until one succeeds. A dish without a picture still works. */
class DishPainter
{
    private const PAUSE = 'ai-dishes:cloudflare-paused';

    /** Cloudflare's error code for a used up daily allowance. */
    private const ALLOWANCE_USED = 4006;

    public function __construct(private DishImageService $images, private HuggingFacePainter $huggingFace, private PollinationsPainter $pollinations) {}

    public function isAvailable(): bool
    {
        return $this->hasCloudflare() || $this->huggingFace->isAvailable() || $this->pollinations->isAvailable();
    }

    /** The stored picture's path, or null when it could not be drawn. */
    public function paint(Dish $dish, ?string $look = null): ?string
    {
        if (! $this->isAvailable()) {
            return null;
        }

        $staged = DishImageService::UPLOAD_DIRECTORY.'/ai-'.Str::random(20);

        try {
            $prompt = $this->prompt($dish, $look ?: (string) $dish->description_en);
            $binary = $this->draw($prompt) ?? $this->huggingFace->draw($prompt) ?? $this->pollinations->draw($prompt);
            if (! $binary) {
                return null;
            }
            Storage::disk('public')->put($staged, $binary);

            return $this->images->store($staged, "{$dish->slug}-ai-".Str::lower(Str::random(6)));
        } catch (Throwable $e) {
            Log::warning("AI dishes: the picture could not be saved. {$e->getMessage()}");

            return null;
        } finally {
            Storage::disk('public')->delete($staged);
        }
    }

    private function hasCloudflare(): bool
    {
        return config('services.cloudflare.account_id') && config('services.cloudflare.token');
    }

    private function prompt(Dish $dish, string $look): string
    {
        $kind = trim((Dish::CUISINES[$dish->cuisine] ?? '').' dish');

        return "Realistic food photograph of {$dish->name_en}, a {$kind}. {$look} One serving, whole dish in view, natural light, simple table, sharp focus. No text, no people, no hands.";
    }

    private function draw(string $prompt): ?string
    {
        if (! $this->hasCloudflare() || Cache::has(self::PAUSE)) {
            return null;
        }

        $url = 'https://api.cloudflare.com/client/v4/accounts/'.config('services.cloudflare.account_id')
            .'/ai/run/'.config('services.cloudflare.image_model');
        $request = Http::withToken(config('services.cloudflare.token'))->acceptJson()->connectTimeout(5)->timeout(25);

        try {
            // FLUX.1 schnell takes JSON and only draws squares, which are cropped to the app's shape when stored.
            $response = str_contains((string) config('services.cloudflare.image_model'), 'flux-1-schnell')
                ? $request->post($url, [
                    'prompt' => Str::limit($prompt.' The dish is centred, with empty table above and below it.', 2048, ''),
                    'steps' => 4,
                ])
                : $request->asMultipart()->post($url, ['prompt' => $prompt, 'width' => '1200', 'height' => '800']);
        } catch (ConnectionException) {
            Log::warning('AI dishes: Cloudflare could not be reached.');

            return null;
        }

        $picture = $response->successful() ? base64_decode((string) $response->json('result.image'), true) : false;
        if (! $picture) {
            if ($response->json('errors.0.code') === self::ALLOWANCE_USED) {
                Cache::put(self::PAUSE, true, now()->addMinutes(10));
            }
            Log::warning("AI dishes: Cloudflare drew no picture, status {$response->status()}, code {$response->json('errors.0.code')}.");

            return null;
        }

        return $picture;
    }
}
