<?php

namespace App\Services\AiDishes;

use App\Models\Category;
use App\Models\Dish;
use App\Models\Ingredient;
use App\Models\User;
use App\Services\Assistant\AssistantRecipe;
use App\Services\Assistant\AssistantUnavailableException;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

/** Writes, draws and saves a dish. */
class DishMaker
{
    public function __construct(private DishWriter $writer, private DishPainter $painter) {}

    public function make(DishBrief $brief): Dish
    {
        $written = $this->writer->write($brief);
        $dish = $this->save($written, $brief);
        $this->addPicture($dish, $written->look);

        return $dish;
    }

    /** Saves a chat recipe for one person. It is never published, so nobody else sees it. */
    public function keep(AssistantRecipe $recipe, User $user, string $key): Dish
    {
        return DB::transaction(function () use ($recipe, $user, $key) {
            $name = Str::limit($recipe->name, 80, '');
            $dish = $user->ownDishes()->create([
                'slug' => (Str::slug($name) ?: 'recipe').'-'.$key,
                'name_en' => $name,
                'prep_time' => 0,
                'cook_time' => min($recipe->minutes, 6000),
                'servings' => min($recipe->servings, 50),
                'difficulty' => count($recipe->steps) <= 6 ? 'easy' : 'medium',
                'spice_level' => 0,
                // Unknown, so the app makes no promises about it.
                'is_vegetarian' => false,
                'cuisine' => '',
                'foods' => [],
                'is_ai' => true,
                'is_published' => false,
            ]);

            $items = array_map(fn ($item) => WrittenDish::ingredient($item['name'], $item['amount']), $recipe->ingredients);
            $dish->ingredients()->sync($this->ingredients(array_values(array_filter($items)), $user));
            $this->addSteps($dish, $recipe->steps);
            $user->favoriteDishes()->attach($dish);

            return $dish;
        });
    }

    public function addPicture(Dish $dish, ?string $look = null): bool
    {
        $path = $this->painter->paint($dish, $look);

        return $path !== null && $dish->update(['image' => $path]);
    }

    private function save(WrittenDish $written, DishBrief $brief): Dish
    {
        return DB::transaction(function () use ($written, $brief) {
            // Someone else's request may have made it in the meantime.
            if (Dish::published()->where(['name_en' => $written->name, 'cuisine' => $brief->cuisine])->exists()) {
                throw new AssistantUnavailableException('The new dish was not usable: exists already.');
            }

            $dish = Dish::create([
                'slug' => $this->freeSlug($written->name),
                'name_en' => $written->name,
                'description_en' => $written->description,
                'prep_time' => $written->prepTime,
                'cook_time' => $written->cookTime,
                'servings' => $written->servings,
                'difficulty' => $written->difficulty,
                'spice_level' => $written->spiceLevel,
                'is_vegetarian' => $written->vegetarian,
                'cuisine' => $brief->cuisine,
                'foods' => $written->foods,
                'is_ai' => true,
                'is_published' => true,
            ]);

            $dish->categories()->sync(Category::whereIn('slug', $written->meals)->pluck('id'));
            $dish->ingredients()->sync($this->ingredients($written->ingredients));
            $this->addSteps($dish, $written->steps);

            return $dish;
        });
    }

    private function addSteps(Dish $dish, array $steps): void
    {
        $dish->steps()->createMany(array_map(
            fn ($text, $index) => ['step_number' => $index + 1, 'text_en' => $text],
            $steps,
            array_keys($steps),
        ));
    }

    /**
     * Existing ingredients are reused, so "Use what I have" finds AI dishes too.
     * New ones in someone's own recipe stay theirs and out of everyone's list.
     */
    private function ingredients(array $items, ?User $owner = null): array
    {
        $known = Ingredient::where(fn ($query) => $query->shared()->when($owner, fn ($q) => $q->orWhere('user_id', $owner->id)))
            ->get(['id', 'slug', 'name_en'])
            ->flatMap(fn (Ingredient $item) => [$this->key($item->slug) => $item->id, $this->key($item->name_en) => $item->id]);
        $rows = [];

        foreach ($items as $order => $item) {
            $key = $this->key($item['name']);
            $id = $known[$key] ?? null;
            if (! $id) {
                $new = ['slug' => Str::slug($item['name']).($owner ? "-u{$owner->id}" : ''), 'name_en' => Str::ucfirst($item['name']), 'group' => 'other'];
                $id = ($owner ? $owner->ownIngredients()->create($new) : Ingredient::create($new))->id;
                $known[$key] = $id;
            }

            // An ingredient listed twice, such as oil for frying, becomes one row.
            $amount = collect([$rows[$id]['quantity_en'] ?? null, $item['amount']])->filter()->implode(' + ');
            $rows[$id] = ['quantity_en' => $amount, 'is_optional' => false, 'sort_order' => $rows[$id]['sort_order'] ?? $order + 1];
        }

        return $rows;
    }

    private function key(string $name): string
    {
        // "All-Purpose Flour (Maida)" is the same as "All-purpose flour".
        return Str::slug(Str::singular(trim(preg_replace('/\s*\(.*?\)/', '', $name))));
    }

    /** Hidden dishes keep their address, so they can be shown again later. */
    private function freeSlug(string $name): string
    {
        $slug = $base = Str::slug($name);
        for ($n = 2; Dish::where('slug', $slug)->exists(); $n++) {
            $slug = "{$base}-{$n}";
        }

        return $slug;
    }
}
