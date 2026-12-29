<?php

namespace App\Models;

use App\Support\ContentCache;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

/** Switches the admin can change without a new app version. */
#[Fillable(['key', 'value'])]
class AppSetting extends Model
{
    public const RAMADAN_TABS = 'ramadan_tabs';

    /** Used until the admin saves something else. */
    public const DEFAULTS = [self::RAMADAN_TABS => false];

    protected $primaryKey = 'key';

    protected $keyType = 'string';

    public $incrementing = false;

    protected static function booted(): void
    {
        static::saved(fn () => ContentCache::forget(ContentCache::SETTINGS));
        static::deleted(fn () => ContentCache::forget(ContentCache::SETTINGS));
    }

    protected function casts(): array
    {
        return ['value' => 'json'];
    }

    /** @return array<string, mixed> */
    public static function values(): array
    {
        return ContentCache::remember(ContentCache::SETTINGS, fn () => [
            ...self::DEFAULTS,
            ...self::query()->get()->pluck('value', 'key')->only(array_keys(self::DEFAULTS))->all(),
        ]);
    }

    public static function put(string $key, mixed $value): void
    {
        self::updateOrCreate(['key' => $key], ['value' => $value]);
    }
}
