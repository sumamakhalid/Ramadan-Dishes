<?php

namespace App\Http\Requests\Assistant;

use App\Services\Assistant\AssistantPreferences;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Validator;

class AskAssistantRequest extends FormRequest
{
    /** Earlier messages the app may send along (question and answer pairs). */
    public const MAX_HISTORY = 10;

    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'message' => ['required', 'string', 'max:500'],
            'history' => ['sometimes', 'array', 'list', 'max:'.self::MAX_HISTORY],
            'history.*.role' => ['required', 'in:user,assistant'],
            'history.*.content' => ['required', 'string', 'max:2000'],
            'cuisines' => ['sometimes', 'array', 'list', 'max:20'],
            'cuisines.*' => ['string', 'max:30', 'regex:/^[a-z-]+$/'],
            'vegetarian' => ['sometimes', 'boolean'],
        ];
    }

    public function after(): array
    {
        return [
            function (Validator $validator) {
                if ($validator->errors()->isNotEmpty()) {
                    return;
                }

                $roles = array_column($this->input('history', []), 'role');
                $expected = array_map(fn (int $i) => $i % 2 ? 'assistant' : 'user', array_keys($roles));

                if (count($roles) % 2 || $roles !== $expected) {
                    $validator->errors()->add('history', __('api.assistant.invalid_history'));
                }
            },
        ];
    }

    public function preferences(): AssistantPreferences
    {
        return new AssistantPreferences($this->validated('cuisines', []), $this->boolean('vegetarian'));
    }

    /** @return array<int, array{role: string, content: string}> */
    public function conversation(): array
    {
        $history = array_map(
            fn (array $m) => ['role' => $m['role'], 'content' => $m['content']],
            $this->validated('history', []),
        );

        return [...$history, ['role' => 'user', 'content' => $this->validated('message')]];
    }
}
