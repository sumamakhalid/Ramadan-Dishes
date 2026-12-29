<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Assistant\AskAssistantRequest;
use App\Http\Resources\DishListResource;
use App\Models\Dish;
use App\Services\AiDishes\SaveToken;
use App\Services\Assistant\AssistantBusyException;
use App\Services\Assistant\AssistantQuota;
use App\Services\Assistant\AssistantUnavailableException;
use App\Services\Assistant\CookingAssistant;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Collection;

class AssistantController extends Controller
{
    public const MAX_DISHES = 4;

    public function __invoke(AskAssistantRequest $request, CookingAssistant $assistant, AssistantQuota $quota): JsonResponse
    {
        $user = $request->user();

        if ($quota->userLimitReached($user)) {
            return ApiResponse::error(__('api.assistant.daily_limit'), 429);
        }
        if ($quota->totalLimitReached()) {
            return ApiResponse::error(__('api.assistant.busy_today'), 429);
        }

        // Counted before asking, so parallel requests can't slip past the limit.
        $quota->use($user);

        try {
            $reply = $assistant->reply($request->conversation(), $request->preferences());
        } catch (AssistantBusyException $e) {
            $quota->refund($user);

            return ApiResponse::error(__($e->untilTomorrow ? 'api.assistant.busy_today' : 'api.assistant.busy_now'), 429);
        } catch (AssistantUnavailableException $e) {
            $quota->refund($user);
            report($e);

            return ApiResponse::error(__('api.assistant.unavailable'), 503);
        }

        return ApiResponse::success([
            'reply' => $reply->text,
            'dishes' => DishListResource::collection($this->dishes($reply->dishSlugs, $user))->resolve($request),
            'recipe' => $reply->recipe,
            'save_token' => $reply->recipe ? SaveToken::for($reply->recipe, $user) : null,
            'remaining' => $quota->remaining($user),
        ]);
    }

    /** Only dishes that really exist and are published, in the assistant's order. */
    private function dishes(array $slugs, $user): Collection
    {
        $slugs = array_slice(array_values(array_unique($slugs)), 0, self::MAX_DISHES);

        return Dish::query()
            ->published()
            ->withIsFavorite($user)
            ->whereIn('slug', $slugs)
            ->get()
            ->sortBy(fn (Dish $dish) => array_search($dish->slug, $slugs, true))
            ->values();
    }
}
