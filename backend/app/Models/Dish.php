<?php

namespace App\Models;

use App\Models\Concerns\HasLocalizedAttributes;
use App\Services\DishImageService;
use App\Support\ContentCache;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable([
    'slug', 'name_en', 'name_ur', 'description_en', 'description_ur', 'image',
    'prep_time', 'cook_time', 'servings', 'difficulty', 'spice_level',
    'is_vegetarian', 'is_published', 'is_ai', 'view_count', 'cuisine', 'foods',
    'is_sehri', 'is_iftar', 'iftar_type', 'source_name', 'source_url', 'is_approved',
])]
class Dish extends Model
{
    use HasFactory, HasLocalizedAttributes;

    protected static function booted(): void
    {
        // Category lists show published dish counts.
        static::saved(fn () => ContentCache::forget(ContentCache::CATEGORIES));
        static::deleted(function (Dish $dish) {
            ContentCache::forget(ContentCache::CATEGORIES);
            app(DishImageService::class)->delete($dish->image);
        });
    }

    public const DIFFICULTIES = ['easy', 'medium', 'hard'];

    /** The app matches these keys with people's interests, so don't rename them. */
    public const CUISINES = [
        'pakistani' => 'Pakistani', 'italian' => 'Italian', 'chinese' => 'Chinese', 'turkish' => 'Turkish',
        'middle-eastern' => 'Middle Eastern', 'mexican' => 'Mexican', 'japanese' => 'Japanese',
        'thai' => 'Thai', 'american' => 'American',
    ];

    /** The app matches these keys with people's favourite food categories. */
    public const FOODS = [
        'rice' => 'Rice', 'curry' => 'Curries', 'bbq' => 'BBQ and grill', 'pasta' => 'Pasta and noodles',
        'bread' => 'Bread and baking', 'soup' => 'Soups', 'salad' => 'Salads', 'seafood' => 'Seafood',
        'fast-food' => 'Fast food', 'dessert' => 'Desserts', 'drinks' => 'Drinks',
    ];

    /** Ramadan meals. The app uses these keys, so don't rename them. */
    public const MEALS = ['sehri' => 'Sehri', 'iftar' => 'Iftar'];

    public const IFTAR_TYPES = ['snack' => 'Snack', 'main' => 'Main dish', 'drink' => 'Drink', 'sweet' => 'Sweet'];

    protected $table = 'dishes';

    protected function casts(): array
    {
        return [
            'prep_time' => 'integer',
            'cook_time' => 'integer',
            'servings' => 'integer',
            'spice_level' => 'integer',
            'is_vegetarian' => 'boolean',
            'is_published' => 'boolean',
            'is_ai' => 'boolean',
            'view_count' => 'integer',
            'foods' => 'array',
            'is_sehri' => 'boolean',
            'is_iftar' => 'boolean',
            'is_approved' => 'boolean',
        ];
    }

    public function getRouteKeyName(): string
    {
        return 'slug';
    }

    public function categories(): BelongsToMany
    {
        return $this->belongsToMany(Category::class)->orderBy('sort_order');
    }

    public function ingredients(): BelongsToMany
    {
        return $this->belongsToMany(Ingredient::class)
            ->using(DishIngredient::class)
            ->withPivot(['id', 'quantity_en', 'quantity_ur', 'is_optional', 'sort_order'])
            ->orderByPivot('sort_order');
    }

    /** Direct access to pivot rows, used by the admin repeater. */
    public function dishIngredients(): HasMany
    {
        return $this->hasMany(DishIngredient::class)->orderBy('sort_order');
    }

    public function steps(): HasMany
    {
        return $this->hasMany(Step::class)->orderBy('step_number');
    }

    public function favoritedBy(): BelongsToMany
    {
        return $this->belongsToMany(User::class, 'favorites')->withTimestamps();
    }

    /** @return list<string> */
    public function meals(): array
    {
        return array_values(array_filter([$this->is_sehri ? 'sehri' : null, $this->is_iftar ? 'iftar' : null]));
    }

    public function totalTime(): int
    {
        return $this->prep_time + $this->cook_time;
    }

    public function thumbnailUrl(): ?string
    {
        return app(DishImageService::class)->thumbnailUrl($this->image);
    }

    public function largeUrl(): ?string
    {
        return app(DishImageService::class)->largeUrl($this->image);
    }

    public function scopePublished(Builder $query): void
    {
        $query->where('is_published', true)->shared();
    }

    /** Published dishes that a person has checked. AI dishes stay out until someone approves them. */
    public function scopeApproved(Builder $query): void
    {
        $query->published()->where($query->qualifyColumn('is_approved'), true);
    }

    /** @param  key-of<self::MEALS>  $meal */
    public function scopeForMeal(Builder $query, string $meal): void
    {
        $query->where($query->qualifyColumn($meal === 'sehri' ? 'is_sehri' : 'is_iftar'), true);
    }

    /** Without the recipes people saved for themselves. */
    public function scopeShared(Builder $query): void
    {
        $query->whereNull($query->qualifyColumn('user_id'));
    }

    /** Published dishes, plus this person's own. */
    public function scopeVisibleTo(Builder $query, ?User $user): void
    {
        $query->where(fn (Builder $q) => $q->published()
            ->when($user, fn (Builder $q) => $q->orWhere($q->qualifyColumn('user_id'), $user->id)));
    }

    public function scopeVegetarian(Builder $query): void
    {
        $query->where('is_vegetarian', true);
    }

    /** Filter by total time (prep + cook) in minutes. */
    public function scopeMaxTime(Builder $query, int $minutes): void
    {
        $query->whereRaw('(prep_time + cook_time) <= ?', [$minutes]);
    }

    public function scopeInCategory(Builder $query, string $slug): void
    {
        $query->whereHas('categories', fn (Builder $q) => $q->where('slug', $slug));
    }

    /**
     * Adds a boolean `is_favorite` column for the given user (always false for guests)
     * using a single EXISTS subquery instead of a query per dish.
     */
    public function scopeWithIsFavorite(Builder $query, ?User $user): void
    {
        if (! $user) {
            if ($query->getQuery()->columns === null) {
                $query->select($query->qualifyColumn('*'));
            }
            $query->selectRaw('0 as is_favorite');

            return;
        }

        $query->withExists(['favoritedBy as is_favorite' => fn (Builder $q) => $q->whereKey($user->getKey())]);
    }

    /** Case-insensitive search in English and Urdu names. */
    public function scopeSearch(Builder $query, string $term): void
    {
        $like = '%'.str_replace(['%', '_'], ['\%', '\_'], $term).'%';

        $query->where(fn (Builder $q) => $q->whereLike('name_en', $like)->orWhereLike('name_ur', $like));
    }
}
