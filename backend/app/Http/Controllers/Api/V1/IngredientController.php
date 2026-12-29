<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\IngredientResource;
use App\Models\Ingredient;
use App\Support\ApiResponse;
use App\Support\ContentCache;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class IngredientController extends Controller
{
    /**
     * Ingredients grouped for the finder screen: [{ key, name, ingredients: [...] }],
     * in a fixed group order, common ones first within each group.
     */
    public function index(Request $request): JsonResponse
    {
        $groups = ContentCache::remember(ContentCache::INGREDIENTS, function () use ($request) {
            $byGroup = Ingredient::query()->shared()
                ->orderByDesc('is_common')
                ->orderBy('name_en')
                ->get()
                ->groupBy('group');

            return collect(Ingredient::GROUPS)
                ->filter(fn (string $group) => $byGroup->has($group))
                ->map(fn (string $group) => [
                    'key' => $group,
                    'name' => __("api.content.groups.{$group}"),
                    'ingredients' => IngredientResource::collection($byGroup[$group])->resolve($request),
                ])
                ->values()
                ->all();
        });

        return ApiResponse::success($groups);
    }
}
