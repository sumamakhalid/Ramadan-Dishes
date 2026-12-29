<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Dishes\DishesForMeRequest;
use App\Http\Resources\DishCatalogueResource;
use App\Models\Dish;
use App\Services\AiDishes\DishMaker;
use App\Services\AiDishes\DishPainter;
use App\Services\AiDishes\DishPlanner;
use App\Services\AiDishes\DishQuota;
use App\Services\Assistant\AssistantBusyException;
use App\Services\Assistant\AssistantUnavailableException;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;

/**
 * Makes one dish that is missing for someone's taste. The app calls this again until
 * `done` is true, so people see dishes appear one by one.
 */
class AiDishController extends Controller
{
    public function __invoke(DishesForMeRequest $request, DishPlanner $planner, DishMaker $maker, DishPainter $painter, DishQuota $quota): JsonResponse
    {
        $taste = $request->taste();
        $brief = $planner->next($taste);
        $answer = fn (?Dish $dish, bool $done) => ApiResponse::success([
            'dish' => $dish ? (new DishCatalogueResource($dish->load('categories')))->resolve($request) : null,
            'done' => $done,
            'ready' => $planner->ready($taste),
            'target' => $planner->target(),
        ]);
        // Pictures that failed earlier, for example because the daily limit was reached.
        $bare = $painter->isAvailable()
            ? $planner->matching($taste)->first(fn (Dish $dish) => $dish->is_ai && ! $dish->image)
            : null;

        if (! $brief && ! $bare) {
            return $answer(null, true);
        }
        if (! config('services.groq.key')) {
            return ApiResponse::error(__('api.ai_dishes.unavailable'), 503);
        }

        if ($quota->isReached($request)) {
            return ApiResponse::error(__('api.ai_dishes.daily_limit'), 429);
        }
        // Counted even when it fails, because a failed try uses the allowance too.
        $quota->use($request);

        if ($bare && $maker->addPicture($bare)) {
            return $answer($bare, false);
        }
        if (! $brief) {
            return $answer(null, true);
        }

        try {
            return $answer($maker->make($brief), false);
        } catch (AssistantBusyException $e) {
            $quota->refund($request);

            // 429 means nothing more today; after a 503 the app waits a little and tries again.
            return $e->untilTomorrow
                ? ApiResponse::error(__('api.ai_dishes.daily_limit'), 429)
                : ApiResponse::error(__('api.ai_dishes.busy'), 503);
        } catch (AssistantUnavailableException $e) {
            report($e);

            return ApiResponse::error(__('api.ai_dishes.unavailable'), 503);
        }
    }
}
