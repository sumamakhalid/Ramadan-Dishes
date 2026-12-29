<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\DishListResource;
use App\Models\Dish;
use App\Services\AiDishes\DishMaker;
use App\Services\AiDishes\DishQuota;
use App\Services\AiDishes\SaveToken;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/** Recipes someone saved from Ask the Chef. Only they can see them. */
class MyDishController extends Controller
{
    public const MAX_DISHES = 100;

    public function index(Request $request): JsonResponse
    {
        $dishes = $request->user()->ownDishes()->withIsFavorite($request->user())->latest('id')->get();

        return ApiResponse::success(DishListResource::collection($dishes));
    }

    public function store(Request $request, DishMaker $maker, DishQuota $quota): JsonResponse
    {
        $token = $request->validate(['save_token' => ['required', 'string', 'max:60000']])['save_token'];
        $user = $request->user();
        $recipe = SaveToken::read($token, $user);

        if (! $recipe) {
            return ApiResponse::error(__('api.my_dishes.invalid'), 422);
        }

        // Tapping twice, or again after a lost connection, gives the same dish.
        $key = substr(sha1($token), 0, 12);
        $dish = $user->ownDishes()->where('slug', 'like', "%-{$key}")->first();

        if (! $dish) {
            if ($user->ownDishes()->count() >= self::MAX_DISHES) {
                return ApiResponse::error(__('api.my_dishes.full', ['count' => self::MAX_DISHES]), 422);
            }

            $dish = $maker->keep($recipe, $user, $key);
            // Without allowance the recipe is still worth keeping, just without a picture.
            if (! $quota->isReached($request)) {
                $quota->use($request);
                $maker->addPicture($dish, 'Made with '.implode(', ', array_slice(array_column($recipe->ingredients, 'name'), 0, 8)).'.');
            }
        }

        return ApiResponse::success(new DishListResource($dish), __('api.my_dishes.saved'));
    }

    public function destroy(Request $request, int $dish): JsonResponse
    {
        $user = $request->user();
        /** @var Dish $own */
        $own = $user->ownDishes()->findOrFail($dish);
        $own->delete();
        $user->ownIngredients()->whereDoesntHave('dishes')->delete();

        return ApiResponse::success(null, __('api.my_dishes.deleted'));
    }
}
