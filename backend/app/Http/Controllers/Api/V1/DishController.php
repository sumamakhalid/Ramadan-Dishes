<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Content\ListDishesRequest;
use App\Http\Requests\Content\RandomDishRequest;
use App\Http\Requests\Content\SearchDishesRequest;
use App\Http\Resources\DishCatalogueResource;
use App\Http\Resources\DishDetailResource;
use App\Http\Resources\DishListResource;
use App\Models\Dish;
use App\Services\Content\RandomDishService;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DishController extends Controller
{
    public const PER_PAGE = 15;

    public const POPULAR_LIMIT = 10;

    public const CATALOGUE_LIMIT = 500;

    /** Approved dishes only. Optional filters: meal=sehri|iftar, iftar_type=snack|main|drink|sweet. */
    public function index(ListDishesRequest $request): JsonResponse
    {
        $dishes = Dish::query()
            ->approved()
            ->when($request->validated('meal'), fn ($q, $meal) => $q->forMeal($meal))
            ->when($request->validated('iftar_type'), fn ($q, $type) => $q->forMeal('iftar')->where('iftar_type', $type))
            ->withIsFavorite($request->user())
            // A fixed order, so every phone picks the same dish of the day from this list.
            ->orderBy('id')
            ->paginate((int) $request->validated('per_page', self::PER_PAGE))
            ->withQueryString();

        return ApiResponse::success(DishListResource::collection($dishes));
    }

    public function show(Request $request, string $slug): JsonResponse
    {
        $dish = $this->detailQuery($request)->visibleTo($request->user())->where('slug', $slug)->firstOrFail();

        // Query-builder increment: no updated_at bump and no model events (which would flush caches).
        Dish::whereKey($dish->id)->toBase()->increment('view_count');
        $dish->view_count++;

        return ApiResponse::success(new DishDetailResource($dish));
    }

    public function random(RandomDishRequest $request, RandomDishService $service): JsonResponse
    {
        $dishId = $service->pick(
            [
                'category' => $request->validated('category'),
                'vegetarian' => $request->boolean('vegetarian'),
                'max_time' => $request->validated('max_time') ? (int) $request->validated('max_time') : null,
            ],
            $request->user(),
            $request->excludedIds(),
        );

        if (! $dishId) {
            return ApiResponse::error(__('api.content.no_random_dish'), 404);
        }

        $dish = $this->detailQuery($request)->published()->whereKey($dishId)->firstOrFail();

        return ApiResponse::success(new DishDetailResource($dish));
    }

    public function popular(Request $request): JsonResponse
    {
        $dishes = Dish::query()
            ->published()
            ->withIsFavorite($request->user())
            ->orderByDesc('view_count')
            ->orderBy('id')
            ->limit(self::POPULAR_LIMIT)
            ->get();

        return ApiResponse::success(DishListResource::collection($dishes));
    }

    /**
     * All dishes, most viewed first, with their labels. The app picks "For you"
     * from this list itself.
     */
    public function catalogue(): JsonResponse
    {
        $dishes = Dish::query()
            ->published()
            ->with('categories')
            ->orderByDesc('view_count')
            ->orderBy('id')
            ->limit(self::CATALOGUE_LIMIT)
            ->get();

        return ApiResponse::success(DishCatalogueResource::collection($dishes));
    }

    public function search(SearchDishesRequest $request): JsonResponse
    {
        $dishes = Dish::query()
            ->published()
            ->search($request->validated('q'))
            ->withIsFavorite($request->user())
            ->orderByDesc('view_count')
            ->orderBy('id')
            ->paginate(self::PER_PAGE)
            ->withQueryString();

        return ApiResponse::success(DishListResource::collection($dishes));
    }

    /** A dish with everything the detail screen needs, in a fixed number of queries. */
    private function detailQuery(Request $request)
    {
        return Dish::query()
            ->withIsFavorite($request->user())
            ->with(['categories', 'ingredients', 'steps']);
    }
}
