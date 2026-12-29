<?php

namespace App\Http\Resources;

use App\Models\Dish;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Lightweight dish card for lists, grids and search results.
 *
 * @mixin Dish
 */
class DishListResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'slug' => $this->slug,
            'name' => $this->localized('name'),
            'image_url' => $this->thumbnailUrl(),
            'total_time' => $this->totalTime(),
            'servings' => $this->servings,
            'cook_time' => $this->cook_time,
            'meals' => $this->meals(),
            'iftar_type' => $this->is_iftar ? $this->iftar_type : null,
            'difficulty' => $this->difficulty,
            'spice_level' => $this->spice_level,
            'is_vegetarian' => $this->is_vegetarian,
            'is_ai' => (bool) $this->is_ai,
            'cuisine' => $this->cuisine ?: null,
            // Present when loaded with withExists(['favoritedBy as is_favorite' => ...]).
            'is_favorite' => $this->whenHas('is_favorite', fn () => (bool) $this->is_favorite),
        ];
    }
}
