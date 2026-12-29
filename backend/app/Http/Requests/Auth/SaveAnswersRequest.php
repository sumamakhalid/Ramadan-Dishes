<?php

namespace App\Http\Requests\Auth;

use App\Http\Requests\Dishes\DishesForMeRequest;
use App\Models\Dish;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/** The answers from "My interests" and "About you". */
class SaveAnswersRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            // The app's own ids, such as "cuisine:italian" or "meal:dinner".
            'interests' => ['present', 'array', 'max:50'],
            'interests.*' => ['string', 'distinct', 'regex:/^(cuisine|meal|style):[a-z-]{1,40}$/'],
            'foods' => ['present', 'array'],
            'foods.*' => ['string', 'distinct', Rule::in(array_keys(Dish::FOODS))],
            'region' => ['nullable', Rule::in(DishesForMeRequest::REGIONS)],
            'nationality' => ['nullable', 'string', 'regex:/^[A-Z]{2}$/'],
            'diet' => ['nullable', Rule::in(['veg', 'nonveg'])],
        ];
    }
}
