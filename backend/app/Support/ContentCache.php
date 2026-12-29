<?php

namespace App\Support;

use App\Http\Middleware\SetLocale;
use Closure;
use Illuminate\Support\Facades\Cache;

/**
 * Per-language cache for rarely changing public lists (categories, ingredients).
 *
 * Model events flush these keys when records change. The TTL is a safety net
 * for changes that bypass model events (e.g. raw pivot syncs).
 */
class ContentCache
{
    public const CATEGORIES = 'categories';

    public const INGREDIENTS = 'ingredients';

    public const SETTINGS = 'settings';

    private const TTL_SECONDS = 6 * 60 * 60;

    public static function remember(string $list, Closure $callback): mixed
    {
        return Cache::remember(self::key($list, app()->getLocale()), self::TTL_SECONDS, $callback);
    }

    public static function forget(string $list): void
    {
        foreach (SetLocale::SUPPORTED as $locale) {
            Cache::forget(self::key($list, $locale));
        }
    }

    public static function flushAll(): void
    {
        self::forget(self::CATEGORIES);
        self::forget(self::INGREDIENTS);
    }

    private static function key(string $list, string $locale): string
    {
        return "content:{$list}:{$locale}";
    }
}
