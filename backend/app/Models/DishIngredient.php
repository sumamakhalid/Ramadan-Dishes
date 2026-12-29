<?php

namespace App\Models;

use App\Models\Concerns\HasLocalizedAttributes;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\Pivot;

/**
 * Pivot between a dish and an ingredient, carrying the quantity.
 * It has its own id so the admin panel can edit rows through a repeater.
 */
class DishIngredient extends Pivot
{
    use HasLocalizedAttributes;

    protected $table = 'dish_ingredient';

    public $incrementing = true;

    public $timestamps = false;

    protected $fillable = ['dish_id', 'ingredient_id', 'quantity_en', 'quantity_ur', 'is_optional', 'sort_order'];

    protected function casts(): array
    {
        return [
            'is_optional' => 'boolean',
            'sort_order' => 'integer',
        ];
    }

    public function dish(): BelongsTo
    {
        return $this->belongsTo(Dish::class);
    }

    public function ingredient(): BelongsTo
    {
        return $this->belongsTo(Ingredient::class);
    }
}
