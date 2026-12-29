<?php

namespace App\Http\Resources;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin User
 *
 * Deliberately whitelists fields: password, google_id and is_admin are never exposed.
 */
class UserResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'email' => $this->email,
            'avatar_url' => $this->avatarUrl(),
            // Always English now; app version 1.0.1 still reads this field and breaks without it.
            'preferred_language' => 'en',
            'has_password' => $this->password !== null,
            // From "My interests" and "About you"; null when never saved.
            'answers' => $this->answers,
            'created_at' => $this->created_at?->toIso8601String(),
        ];
    }
}
