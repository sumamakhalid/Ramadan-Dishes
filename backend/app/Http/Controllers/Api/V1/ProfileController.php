<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\SaveAnswersRequest;
use App\Http\Requests\Auth\UpdateProfileRequest;
use App\Http\Resources\UserResource;
use App\Services\AccountDeletionService;
use App\Services\AvatarService;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ProfileController extends Controller
{
    public function show(Request $request): JsonResponse
    {
        return ApiResponse::success(new UserResource($request->user()));
    }

    public function update(UpdateProfileRequest $request, AvatarService $avatars): JsonResponse
    {
        $user = $request->user();
        $user->fill($request->safe()->only(['name']));

        if ($request->hasFile('avatar')) {
            $avatars->delete($user->avatar);
            $user->avatar = $avatars->store($request->file('avatar'));
        } elseif ($request->boolean('remove_avatar')) {
            $avatars->delete($user->avatar);
            $user->avatar = null;
        }

        $user->save();

        return ApiResponse::success(new UserResource($user), __('api.auth.profile_updated'));
    }

    public function saveAnswers(SaveAnswersRequest $request): JsonResponse
    {
        $request->user()->forceFill(['answers' => $request->validated()])->save();

        return ApiResponse::success(null, __('api.auth.profile_updated'));
    }

    /**
     * Permanently delete the signed-in user's account (required by Google Play).
     */
    public function destroy(Request $request, AccountDeletionService $accounts): JsonResponse
    {
        $user = $request->user();

        if (! $accounts->canDelete($user)) {
            return ApiResponse::error(__('api.auth.admin_cannot_delete'), 403);
        }

        $accounts->delete($user);

        return ApiResponse::success(null, __('api.auth.account_deleted'));
    }
}
