<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Sets the app locale from the Accept-Language header so API resources,
 * validation and other messages come back in English or Urdu.
 */
class SetLocale
{
    public const SUPPORTED = ['en', 'ur'];

    public const DEFAULT = 'en';

    public function handle(Request $request, Closure $next): Response
    {
        $locale = self::resolve($request->header('Accept-Language'));

        app()->setLocale($locale);

        $response = $next($request);
        $response->headers->set('Content-Language', $locale);

        return $response;
    }

    /**
     * Accepts plain values ("ur") as well as full headers ("ur-PK,ur;q=0.9,en;q=0.8"),
     * returning the first supported language in preference order.
     */
    public static function resolve(?string $header): string
    {
        if (! $header) {
            return self::DEFAULT;
        }

        $candidates = collect(explode(',', $header))
            ->map(function (string $part) {
                [$tag, $q] = array_pad(explode(';q=', trim($part)), 2, '1');

                return ['lang' => strtolower(substr(trim($tag), 0, 2)), 'q' => (float) $q];
            })
            ->sortByDesc('q');

        return $candidates->first(fn ($c) => in_array($c['lang'], self::SUPPORTED, true))['lang'] ?? self::DEFAULT;
    }
}
