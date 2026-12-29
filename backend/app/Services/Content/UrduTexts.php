<?php

namespace App\Services\Content;

use App\Support\ContentCache;
use Illuminate\Support\Facades\DB;

/**
 * Fills empty Urdu names of categories and ingredients from database/seeders/data/urdu.json.
 * Never overwrites Urdu that is already there. Recipes carry their own Urdu.
 */
class UrduTexts
{
    public function fill(): void
    {
        $texts = json_decode(file_get_contents(database_path('seeders/data/urdu.json')), true, flags: JSON_THROW_ON_ERROR);

        DB::transaction(function () use ($texts) {
            $this->fillNames('categories', $texts['categories']);
            $this->fillNames('ingredients', $texts['ingredients']);
        });

        ContentCache::flushAll();
    }

    /** @param  array<string, string>  $names  keyed by slug */
    private function fillNames(string $table, array $names): void
    {
        foreach (DB::table($table)->whereNull('name_ur')->pluck('slug', 'id') as $id => $slug) {
            if (isset($names[$slug])) {
                DB::table($table)->where('id', $id)->update(['name_ur' => $names[$slug]]);
            }
        }
    }
}
