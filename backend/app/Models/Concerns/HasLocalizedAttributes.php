<?php

namespace App\Models\Concerns;

/**
 * Bilingual content is stored in sibling columns (name_en / name_ur).
 * This trait resolves the right column for the current app locale,
 * which the SetLocale middleware sets from the Accept-Language header.
 */
trait HasLocalizedAttributes
{
    public const SUPPORTED_LOCALES = ['en', 'ur'];

    public const FALLBACK_LOCALE = 'en';

    /**
     * Return "{$attribute}_{locale}", falling back to English when the
     * requested translation is empty.
     */
    public function localized(string $attribute, ?string $locale = null): ?string
    {
        $locale ??= app()->getLocale();

        if (! in_array($locale, self::SUPPORTED_LOCALES, true)) {
            $locale = self::FALLBACK_LOCALE;
        }

        $value = $this->getAttribute("{$attribute}_{$locale}");

        if (($value === null || $value === '') && $locale !== self::FALLBACK_LOCALE) {
            $value = $this->getAttribute("{$attribute}_".self::FALLBACK_LOCALE);
        }

        return $value;
    }
}
