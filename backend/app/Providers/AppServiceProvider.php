<?php

namespace App\Providers;

use App\Services\Assistant\CookingAssistant;
use App\Services\Assistant\GroqCookingAssistant;
use App\Services\Assistant\UnavailableCookingAssistant;
use App\Services\DatabaseFilesystemAdapter;
use App\Services\Google\GoogleTokenVerifier;
use App\Services\Google\TokenInfoGoogleTokenVerifier;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Contracts\Foundation\Application;
use Illuminate\Filesystem\FilesystemAdapter;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\ServiceProvider;
use League\Flysystem\Filesystem;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        $this->app->bind(GoogleTokenVerifier::class, fn () => new TokenInfoGoogleTokenVerifier(
            config('services.google.client_ids'),
            config('services.google.tokeninfo_url'),
        ));

        $this->app->bind(CookingAssistant::class, fn ($app) => $app->make(
            config('services.groq.key') ? GroqCookingAssistant::class : UnavailableCookingAssistant::class,
        ));
    }

    public function boot(): void
    {
        $this->configureRateLimiting();
        $this->registerDatabaseDisk();
    }

    private function registerDatabaseDisk(): void
    {
        Storage::extend('database', function (Application $app, array $config) {
            $adapter = new DatabaseFilesystemAdapter($app['db']->connection(), $config['url']);

            // A failed upload must be reported, never saved as a missing picture.
            $config['throw'] = true;

            return new FilesystemAdapter(new Filesystem($adapter, $config), $adapter, $config);
        });
    }

    private function configureRateLimiting(): void
    {
        $email = fn (Request $request) => strtolower((string) $request->input('email'));

        // Per email+IP to slow down password guessing without locking out a shared network.
        RateLimiter::for('login', fn (Request $request) => [
            Limit::perMinute(5)->by('login:'.$email($request).'|'.$request->ip()),
            Limit::perMinute(30)->by('login-ip:'.$request->ip()),
        ]);

        RateLimiter::for('register', fn (Request $request) => Limit::perMinute(10)->by('register:'.$request->ip()));

        RateLimiter::for('google', fn (Request $request) => Limit::perMinute(10)->by('google:'.$request->ip()));

        // Each request sends an email, so keep this tight.
        RateLimiter::for('forgot-password', fn (Request $request) => [
            Limit::perMinute(3)->by('forgot:'.$email($request)),
            Limit::perMinute(10)->by('forgot-ip:'.$request->ip()),
        ]);

        // Generous limit for browsing; per user when logged in, otherwise per IP.
        RateLimiter::for('content', fn (Request $request) => Limit::perMinute(120)
            ->by('content:'.($request->user()?->id ?: $request->ip())));

        // Each phone sends a few of these an hour; phones on one network share an address.
        RateLimiter::for('events', fn (Request $request) => Limit::perMinute(60)->by('events:'.$request->ip()));

        // Bursts only; the daily limits are in AssistantQuota.
        RateLimiter::for('assistant', fn (Request $request) => Limit::perMinute(6)->by('assistant:'.$request->user()?->id));

        // Making a dish is slow and uses up the AI providers' daily allowance.
        RateLimiter::for('ai-dishes', fn (Request $request) => Limit::perMinute(12)
            ->by('ai-dishes:'.($request->user()?->id ?: $request->ip())));

        RateLimiter::for('reset-password', fn (Request $request) => Limit::perMinute(10)->by('reset:'.$request->ip()));
    }
}
