<?php

namespace App\Http\Resources;

use App\Models\Dish;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Full recipe. Expects categories, ingredients and steps to be eager loaded
 * and an `is_favorite` attribute (see Dish::scopeWithIsFavorite()).
 *
 * @mixin Dish
 */
class DishDetailResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'slug' => $this->slug,
            'name' => $this->localized('name'),
            'description' => $this->localized('description'),
            'image_url' => $this->largeUrl(),
            'thumbnail_url' => $this->thumbnailUrl(),
            'prep_time' => $this->prep_time,
            'cook_time' => $this->cook_time,
            'total_time' => $this->totalTime(),
            'servings' => $this->servings,
            'difficulty' => $this->difficulty,
            'spice_level' => $this->spice_level,
            'is_vegetarian' => $this->is_vegetarian,
            'is_ai' => (bool) $this->is_ai,
            // Saved from Ask the Chef by the person who is looking at it.
            'is_mine' => $this->user_id !== null,
            'cuisine' => $this->cuisine ?: null,
            'meals' => $this->meals(),
            'iftar_type' => $this->is_iftar ? $this->iftar_type : null,
            'source' => $this->source_name ? ['name' => $this->source_name, 'url' => $this->source_url] : null,
            'view_count' => $this->view_count,
            'is_favorite' => (bool) ($this->is_favorite ?? false),
            'categories' => $this->whenLoaded('categories', fn () => $this->categories->map(fn ($category) => [
                'id' => $category->id,
                'slug' => $category->slug,
                'name' => $category->localized('name'),
            ])),
            'ingredients' => $this->whenLoaded('ingredients', fn () => $this->ingredients->map(fn ($ingredient) => [
                'id' => $ingredient->id,
                'slug' => $ingredient->slug,
                'name' => $ingredient->localized('name'),
                'icon' => $ingredient->icon,
                'group' => $ingredient->group,
                'quantity' => $ingredient->pivot->localized('quantity'),
                'is_optional' => (bool) $ingredient->pivot->is_optional,
                'is_pantry_staple' => $ingredient->is_pantry_staple,
            ])),
            'steps' => $this->whenLoaded('steps', fn () => $this->steps->map(fn ($step) => [
                'step_number' => $step->step_number,
                'text' => $step->localized('text'),
            ])),
        ];
    }
}
