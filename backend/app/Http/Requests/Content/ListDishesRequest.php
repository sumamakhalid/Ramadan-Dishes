<?php

namespace App\Http\Requests\Content;

use App\Models\Dish;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ListDishesRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'meal' => ['sometimes', 'nullable', Rule::in(array_keys(Dish::MEALS))],
            'iftar_type' => ['sometimes', 'nullable', Rule::in(array_keys(Dish::IFTAR_TYPES))],
            'per_page' => ['sometimes', 'integer', 'min:1', 'max:100'],
        ];
    }
}
