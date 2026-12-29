<?php

namespace App\Http\Requests\Content;

use Illuminate\Foundation\Http\FormRequest;

class CategoryDishesRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'vegetarian' => ['sometimes', 'boolean'],
            'max_time' => ['sometimes', 'nullable', 'integer', 'min:1', 'max:1440'],
        ];
    }
}
