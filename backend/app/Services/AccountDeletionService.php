<?php

namespace App\Services;

use App\Models\User;
use Illuminate\Support\Facades\DB;

/**
 * Permanently deletes a user's account and everything stored about them:
 * profile photo, recipes saved from Ask the Chef, login tokens, password reset codes, favorites and the
 * "recently shown" history (the last two cascade with the user row).
 * Admin accounts are never deleted this way.
 */
class AccountDeletionService
{
    public function __construct(private AvatarService $avatars) {}

    public function canDelete(User $user): bool
    {
        return ! $user->is_admin;
    }

    public function delete(User $user): void
    {
        DB::transaction(function () use ($user): void {
            // One by one, so their pictures are deleted too.
            $user->ownDishes()->get()->each->delete();
            $user->tokens()->delete();
            DB::table('password_reset_tokens')->where('email', $user->email)->delete();
            $user->delete();
        });

        $this->avatars->delete($user->avatar);
    }
}
