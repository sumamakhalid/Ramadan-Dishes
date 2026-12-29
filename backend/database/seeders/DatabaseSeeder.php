<?php

namespace Database\Seeders;

use App\Services\Content\UrduTexts;
use App\Support\ContentCache;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $this->call([
            CategorySeeder::class,
            IngredientSeeder::class,
            DishSeeder::class,
            AdminUserSeeder::class,
        ]);

        app(UrduTexts::class)->fill();

        // Pivot syncs don't fire model events, so clear cached lists explicitly.
        ContentCache::flushAll();
    }
}
