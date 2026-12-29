<?php

namespace App\Services\AiDishes;

use App\Models\User;
use App\Services\Assistant\AssistantRecipe;
use Illuminate\Contracts\Encryption\DecryptException;
use Illuminate\Support\Facades\Crypt;

/**
 * Travels with a chat recipe, so that saving it later is possible without
 * storing the chat, and only for what the AI really wrote for this person.
 */
class SaveToken
{
    public static function for(AssistantRecipe $recipe, User $user): string
    {
        return Crypt::encryptString(json_encode(['user' => $user->id, 'recipe' => $recipe]));
    }

    public static function read(string $token, User $user): ?AssistantRecipe
    {
        try {
            $data = json_decode(Crypt::decryptString($token), true);
        } catch (DecryptException) {
            return null;
        }

        return ($data['user'] ?? null) === $user->id ? AssistantRecipe::from($data['recipe'] ?? null) : null;
    }
}
