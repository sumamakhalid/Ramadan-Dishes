<?php

namespace App\Http\Requests\Content;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class RandomDishRequest extends FormRequest
{
    /** Guests send their recently shown IDs; cap the list so the query stays small. */
    public const MAX_EXCLUDE = 50;

    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'category' => ['sometimes', 'nullable', 'string', Rule::exists('categories', 'slug')],
            'vegetarian' => ['sometimes', 'boolean'],
            'max_time' => ['sometimes', 'nullable', 'integer', 'min:1', 'max:1440'],
            'exclude' => ['sometimes', 'nullable', 'string', 'regex:/^\d+(,\d+)*$/'],
        ];
    }

    /** @return int[] */
    public function excludedIds(): array
    {
        $raw = (string) $this->validated('exclude', '');

        return $raw === ''
            ? []
            : array_slice(array_values(array_unique(array_map('intval', explode(',', $raw)))), -self::MAX_EXCLUDE);
    }
}
