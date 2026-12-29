<?php

namespace App\Http\Resources;

use App\Models\Category;
use App\Services\DishImageService;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin Category */
class CategoryResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $images = app(DishImageService::class);

        return [
            'id' => $this->id,
            'slug' => $this->slug,
            'name' => $this->localized('name'),
            'image_url' => $images->largeUrl($this->image),
            'thumbnail_url' => $images->thumbnailUrl($this->image),
            'sort_order' => $this->sort_order,
            // Present when loaded with withCount('publishedDishes as dish_count').
            'dish_count' => $this->whenHas('dish_count', fn () => (int) $this->dish_count),
        ];
    }
}
