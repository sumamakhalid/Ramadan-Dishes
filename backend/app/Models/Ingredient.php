<?php

namespace App\Models;

use App\Models\Concerns\HasLocalizedAttributes;
use App\Models\Concerns\HasNumericRouteKey;
use App\Support\ContentCache;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

#[Fillable(['slug', 'name_en', 'name_ur', 'group', 'icon', 'is_common', 'is_pantry_staple'])]
class Ingredient extends Model
{
    use HasFactory, HasLocalizedAttributes, HasNumericRouteKey;

    protected static function booted(): void
    {
        static::saved(fn () => ContentCache::forget(ContentCache::INGREDIENTS));
        static::deleted(fn () => ContentCache::forget(ContentCache::INGREDIENTS));
    }

    public const GROUPS = ['basics', 'protein', 'vegetables', 'grains_dairy', 'spices', 'other'];

    protected function casts(): array
    {
        return [
            'is_common' => 'boolean',
            'is_pantry_staple' => 'boolean',
        ];
    }

    public function dishes(): BelongsToMany
    {
        return $this->belongsToMany(Dish::class)
            ->using(DishIngredient::class)
            ->withPivot(['quantity_en', 'quantity_ur', 'is_optional', 'sort_order']);
    }

    /** Without the ones that exist only in someone's own recipe. */
    public function scopeShared(Builder $query): void
    {
        $query->whereNull($query->qualifyColumn('user_id'));
    }

    public function scopePantryStaple(Builder $query): void
    {
        $query->where('is_pantry_staple', true);
    }
}
