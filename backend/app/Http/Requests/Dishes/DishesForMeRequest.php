<?php

namespace App\Http\Requests\Dishes;

use App\Models\Dish;
use App\Services\AiDishes\Taste;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/** Only fixed choices, never free text, because the finished dishes are shown to everyone. */
class DishesForMeRequest extends FormRequest
{
    public const REGIONS = [
        'south-asia', 'middle-east', 'central-asia', 'east-asia', 'southeast-asia',
        'africa', 'europe', 'north-america', 'latin-america', 'oceania',
    ];

    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'cuisines' => ['required', 'array', 'min:1'],
            'cuisines.*' => ['string', 'distinct', Rule::in(array_keys(Dish::CUISINES))],
            'foods' => ['sometimes', 'array'],
            'foods.*' => ['string', 'distinct', Rule::in(array_keys(Dish::FOODS))],
            'styles' => ['sometimes', 'array'],
            'styles.*' => ['string', 'distinct', Rule::in(['quick', 'spicy', 'mild'])],
            'vegetarian' => ['sometimes', 'boolean'],
            'region' => ['sometimes', 'nullable', Rule::in(self::REGIONS)],
        ];
    }

    public function taste(): Taste
    {
        return new Taste(
            $this->validated('cuisines'),
            $this->validated('foods', []),
            $this->validated('styles', []),
            $this->boolean('vegetarian'),
            $this->validated('region'),
        );
    }
}
