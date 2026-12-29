<?php

namespace App\Http\Resources;

use App\Models\Ingredient;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin Ingredient */
class IngredientResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'slug' => $this->slug,
            'name' => $this->localized('name'),
            'group' => $this->group,
            'icon' => $this->icon,
            'is_common' => $this->is_common,
            'is_pantry_staple' => $this->is_pantry_staple,
        ];
    }
}
