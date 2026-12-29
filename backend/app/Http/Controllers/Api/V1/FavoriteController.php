<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\DishListResource;
use App\Models\Dish;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class FavoriteController extends Controller
{
    public const PER_PAGE = 15;

    public function index(Request $request): JsonResponse
    {
        $dishes = $request->user()->favoriteDishes()
            ->visibleTo($request->user())
            ->orderByPivot('created_at', 'desc')
            ->paginate(self::PER_PAGE);

        // Everything here is a favorite; set it without another query.
        $dishes->getCollection()->each(fn (Dish $dish) => $dish->setAttribute('is_favorite', true));

        return ApiResponse::success(DishListResource::collection($dishes));
    }

    /** All favorite dish IDs, so the app can render heart states without paging. */
    public function ids(Request $request): JsonResponse
    {
        return ApiResponse::success($request->user()->favoriteDishes()->pluck('dishes.id'));
    }

    public function store(Request $request, int $dish): JsonResponse
    {
        $dish = Dish::visibleTo($request->user())->findOrFail($dish);

        // Idempotent: adding an existing favorite is a no-op.
        $request->user()->favoriteDishes()->syncWithoutDetaching([$dish->id]);

        return ApiResponse::success(['dish_id' => $dish->id, 'is_favorite' => true], __('api.content.favorite_added'));
    }

    public function destroy(Request $request, int $dish): JsonResponse
    {
        // Idempotent: removing a non-favorite (or deleted dish) still succeeds.
        $request->user()->favoriteDishes()->detach($dish);

        return ApiResponse::success(['dish_id' => $dish, 'is_favorite' => false], __('api.content.favorite_removed'));
    }
}
