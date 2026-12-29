<?php

namespace App\Services\Content;

use App\Models\Dish;
use App\Models\Ingredient;
use Illuminate\Database\Query\Builder as QueryBuilder;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;

/**
 * Finds dishes the user can cook with the ingredients they have.
 *
 * Only required (non-optional) ingredients count, and pantry staples are
 * assumed to be in every kitchen, so both are left out of the comparison.
 * The heavy lifting is one grouped SQL query; then two more queries load
 * the matching dishes and the missing ingredients — no per-dish queries.
 */
class IngredientMatcher
{
    /** Dishes missing up to this many ingredients go in the "almost" list. */
    public const MAX_MISSING = 2;

    /** How many dishes to offer when nothing matches. */
    public const CLOSEST = 3;

    /**
     * @param  int[]  $ownedIds
     * @return array{can_make: Collection<int, array>, almost: Collection<int, array>, closest: Collection<int, array>}
     */
    public function match(array $ownedIds, ?string $categorySlug = null, ?string $meal = null): array
    {
        $ownedIds = array_values(array_unique(array_map('intval', $ownedIds)));

        $results = $this->results($this->dishStats($ownedIds, $categorySlug, $meal), $ownedIds);

        [$canMake, $almost] = $results->partition(fn ($r) => $r['missing_ingredients']->isEmpty());

        return [
            'can_make' => $canMake->values(),
            'almost' => $almost->values(),
            'closest' => $results->isEmpty()
                ? $this->results($this->dishStats($ownedIds, $categorySlug, $meal, closest: true), $ownedIds)
                : collect(),
        ];
    }

    /** The dishes with their missing ingredients: those that use something the user has, then fewest missing. */
    private function results(Collection $stats, array $ownedIds): Collection
    {
        if ($stats->isEmpty()) {
            return collect();
        }

        $dishes = Dish::query()->whereKey($stats->keys())->get()->keyBy('id');
        $missing = $this->missingIngredients(
            $stats->filter(fn ($s) => $s->missing_count > 0)->keys()->all(),
            $ownedIds,
        );

        return $stats
            ->filter(fn ($s) => $dishes->has($s->dish_id))
            ->map(fn ($s) => [
                'dish' => $dishes[$s->dish_id],
                'required_count' => (int) $s->required_count,
                'owned_count' => (int) $s->owned_count,
                'match_percentage' => (int) round($s->owned_count / $s->required_count * 100),
                'missing_ingredients' => $missing->get($s->dish_id, collect())->values(),
            ])
            ->sort(fn ($a, $b) => [$a['owned_count'] === 0, $a['missing_ingredients']->count(), $b['match_percentage'], $a['dish']->totalTime(), $a['dish']->id]
                <=> [$b['owned_count'] === 0, $b['missing_ingredients']->count(), $a['match_percentage'], $b['dish']->totalTime(), $b['dish']->id])
            ->values();
    }

    /**
     * One row per candidate dish: how many counted ingredients it needs and how
     * many the user has. Dishes that use none of the user's ingredients, or miss
     * more than MAX_MISSING, are filtered out in SQL. With $closest there is no such limit:
     * it returns the few dishes that miss the least, preferring those that use something the user has.
     *
     * @return Collection<int, object{dish_id:int, required_count:int, owned_count:int, missing_count:int}>
     */
    private function dishStats(array $ownedIds, ?string $categorySlug, ?string $meal, bool $closest = false): Collection
    {
        $placeholders = implode(',', array_fill(0, count($ownedIds), '?'));
        $ownedSum = "SUM(CASE WHEN di.ingredient_id IN ({$placeholders}) THEN 1 ELSE 0 END)";

        return $this->countedIngredients()
            ->when($categorySlug, fn (QueryBuilder $q, string $slug) => $q->whereExists(
                fn (QueryBuilder $sub) => $sub->selectRaw('1')
                    ->from('category_dish as cd')
                    ->join('categories as c', 'c.id', '=', 'cd.category_id')
                    ->whereColumn('cd.dish_id', 'di.dish_id')
                    ->where('c.slug', $slug)
            ))
            ->when($meal, fn (QueryBuilder $q, string $meal) => $q->where($meal === 'sehri' ? 'd.is_sehri' : 'd.is_iftar', true))
            ->groupBy('di.dish_id')
            ->select('di.dish_id')
            ->selectRaw('COUNT(*) as required_count')
            ->selectRaw("{$ownedSum} as owned_count", $ownedIds)
            ->when(
                $closest,
                fn (QueryBuilder $q) => $q
                    ->orderByRaw("CASE WHEN {$ownedSum} >= 1 THEN 0 ELSE 1 END", $ownedIds)
                    ->orderByRaw("COUNT(*) - {$ownedSum}", $ownedIds)
                    ->orderBy('di.dish_id')
                    ->limit(self::CLOSEST),
                fn (QueryBuilder $q) => $q
                    ->havingRaw("{$ownedSum} >= 1", $ownedIds)
                    ->havingRaw("COUNT(*) - {$ownedSum} <= ?", [...$ownedIds, self::MAX_MISSING]),
            )
            ->get()
            ->each(fn ($row) => $row->missing_count = $row->required_count - $row->owned_count)
            ->keyBy('dish_id');
    }

    /**
     * @return Collection<int, Collection<int, array{id:int, slug:string, name:string, icon:?string}>> keyed by dish id
     */
    private function missingIngredients(array $dishIds, array $ownedIds): Collection
    {
        if ($dishIds === []) {
            return collect();
        }

        $rows = $this->countedIngredients()
            ->whereIn('di.dish_id', $dishIds)
            ->whereNotIn('di.ingredient_id', $ownedIds)
            ->orderBy('di.sort_order')
            ->get(['di.dish_id', 'di.ingredient_id']);

        $ingredients = Ingredient::query()->whereKey($rows->pluck('ingredient_id')->unique())->get()->keyBy('id');

        return $rows->groupBy('dish_id')->map(fn (Collection $group) => $group->map(function ($row) use ($ingredients) {
            $ingredient = $ingredients[$row->ingredient_id];

            return [
                'id' => $ingredient->id,
                'slug' => $ingredient->slug,
                'name' => $ingredient->localized('name'),
                'icon' => $ingredient->icon,
            ];
        }));
    }

    /** Required, non-staple ingredients of approved dishes. */
    private function countedIngredients(): QueryBuilder
    {
        return DB::table('dish_ingredient as di')
            ->join('dishes as d', 'd.id', '=', 'di.dish_id')
            ->join('ingredients as i', 'i.id', '=', 'di.ingredient_id')
            ->where('d.is_published', true)
            ->where('d.is_approved', true)
            ->whereNull('d.user_id')
            ->where('di.is_optional', false)
            ->where('i.is_pantry_staple', false);
    }
}
