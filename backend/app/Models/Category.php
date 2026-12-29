<?php

namespace App\Models;

use App\Models\Concerns\HasLocalizedAttributes;
use App\Services\DishImageService;
use App\Support\ContentCache;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Support\Facades\Storage;

#[Fillable(['slug', 'name_en', 'name_ur', 'image', 'sort_order'])]
class Category extends Model
{
    use HasFactory, HasLocalizedAttributes;

    protected static function booted(): void
    {
        static::saved(fn () => ContentCache::forget(ContentCache::CATEGORIES));
        static::deleted(function (Category $category) {
            ContentCache::forget(ContentCache::CATEGORIES);
            app(DishImageService::class)->delete($category->image);
        });
    }

    protected function casts(): array
    {
        return ['sort_order' => 'integer'];
    }

    public function dishes(): BelongsToMany
    {
        return $this->belongsToMany(Dish::class);
    }

    public function publishedDishes(): BelongsToMany
    {
        return $this->dishes()->where('dishes.is_published', true);
    }

    public function imageUrl(): ?string
    {
        return $this->image ? Storage::disk('public')->url($this->image) : null;
    }

    public function getRouteKeyName(): string
    {
        return 'slug';
    }
}
