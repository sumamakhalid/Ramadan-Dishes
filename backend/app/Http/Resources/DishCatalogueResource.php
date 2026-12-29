<?php

namespace App\Http\Resources;

use App\Models\Dish;
use Illuminate\Http\Request;

/**
 * Dish card plus what the app needs to match it to someone's taste.
 * Expects categories to be eager loaded.
 *
 * @mixin Dish
 */
class DishCatalogueResource extends DishListResource
{
    public function toArray(Request $request): array
    {
        return [
            ...parent::toArray($request),
            'foods' => $this->foods ?? [],
            'categories' => $this->categories->pluck('slug'),
        ];
    }
}
