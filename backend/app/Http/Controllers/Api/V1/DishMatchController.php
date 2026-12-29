<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Content\MatchDishesRequest;
use App\Http\Resources\DishListResource;
use App\Services\Content\IngredientMatcher;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;

class DishMatchController extends Controller
{
    public function __invoke(MatchDishesRequest $request, IngredientMatcher $matcher): JsonResponse
    {
        $result = $matcher->match($request->validated('ingredient_ids'), $request->validated('category'), $request->validated('meal'));

        $present = fn ($row) => (new DishListResource($row['dish']))->resolve($request) + [
            'match_percentage' => $row['match_percentage'],
            'required_count' => $row['required_count'],
            'owned_count' => $row['owned_count'],
            'missing_ingredients' => $row['missing_ingredients'],
        ];

        $canMake = $result['can_make']->map($present)->all();

        return ApiResponse::success([
            'can_make' => $canMake,
            'almost' => $result['almost']->map($present)->all(),
            // Only filled when the other two are empty.
            'closest' => $result['closest']->map($present)->all(),
        ], trans_choice('api.content.match_summary', count($canMake), ['count' => count($canMake)]));
    }
}
