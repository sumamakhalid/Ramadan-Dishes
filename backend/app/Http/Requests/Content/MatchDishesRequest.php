<?php

namespace App\Http\Requests\Content;

use App\Models\Dish;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class MatchDishesRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'ingredient_ids' => ['required', 'array', 'min:1', 'max:100'],
            // No per-item `exists` rule (one query per ID); unknown IDs simply match nothing.
            'ingredient_ids.*' => ['integer', 'min:1', 'distinct'],
            'category' => ['sometimes', 'nullable', 'string', Rule::exists('categories', 'slug')],
            'meal' => ['sometimes', 'nullable', Rule::in(array_keys(Dish::MEALS))],
        ];
    }
}
