<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Content\CategoryDishesRequest;
use App\Http\Resources\CategoryResource;
use App\Http\Resources\DishListResource;
use App\Models\Category;
use App\Support\ApiResponse;
use App\Support\ContentCache;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CategoryController extends Controller
{
    public const PER_PAGE = 15;

    public function index(Request $request): JsonResponse
    {
        $categories = ContentCache::remember(ContentCache::CATEGORIES, fn () => CategoryResource::collection(
            Category::query()
                ->withCount('publishedDishes as dish_count')
                ->orderBy('sort_order')
                ->get()
        )->resolve($request));

        return ApiResponse::success($categories);
    }

    /** Optional filters: vegetarian=1, max_time=<total minutes>. */
    public function dishes(CategoryDishesRequest $request, Category $category): JsonResponse
    {
        $dishes = $category->publishedDishes()
            ->when($request->boolean('vegetarian'), fn ($q) => $q->vegetarian())
            ->when($request->validated('max_time'), fn ($q, $minutes) => $q->maxTime((int) $minutes))
            ->withIsFavorite($request->user())
            ->orderByDesc('view_count')
            ->orderBy('dishes.id')
            ->paginate(self::PER_PAGE);

        return ApiResponse::success(DishListResource::collection($dishes));
    }
}
