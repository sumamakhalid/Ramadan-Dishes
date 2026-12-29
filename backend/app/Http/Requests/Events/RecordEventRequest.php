<?php

namespace App\Http\Requests\Events;

use App\Models\AppEvent;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class RecordEventRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return ['name' => ['required', 'string', Rule::in(array_keys(AppEvent::NAMES))]];
    }
}
