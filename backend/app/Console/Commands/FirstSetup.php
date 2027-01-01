<?php

namespace App\Console\Commands;

use App\Models\AppSetting;
use App\Models\Dish;
use App\Services\Content\UrduTexts;
use App\Services\DishImageService;
use App\Support\ContentCache;
use Database\Seeders\DishSeeder;
use Database\Seeders\IngredientSeeder;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;

#[Signature('app:first-setup')]
#[Description('Fill a new server with the dishes, photos and admin account, and add dishes that are new in an update')]
class FirstSetup extends Command
{
    public const DONE = 'first_setup_done';

    /** Slugs this server already received, so deleted dishes do not come back. */
    public const ADDED = 'added_dishes';

    /** The first dishes in the seeder file. Servers set up before ADDED existed received exactly these. */
    public const FIRST_DISHES = 90;

    /**
     * Execute the console command.
     */
    public function handle(DishImageService $images): int
    {
        // Runs on every start; dishes changed or deleted by the admin must stay that way.
        if (AppSetting::whereKey(self::DONE)->exists()) {
            return $this->addNewDishes($images);
        }

        // Safe to repeat, so a setup that was interrupted continues on the next start.
        if ($this->call('db:seed', ['--force' => true]) !== self::SUCCESS) {
            return self::FAILURE;
        }

        Dish::all()->each->update(['is_approved' => true, 'is_published' => true]);
        AppSetting::put(self::ADDED, DishSeeder::slugs());
        AppSetting::put(self::DONE, true);

        $this->components->info(Dish::count().' dishes are live.');

        return self::SUCCESS;
    }

    private function addNewDishes(DishImageService $images): int
    {
        $slugs = DishSeeder::slugs();
        $added = AppSetting::find(self::ADDED)?->value ?? array_slice($slugs, 0, self::FIRST_DISHES);
        $new = array_values(array_diff($slugs, $added));

        if ($new === []) {
            $this->components->info('This server already has every dish.');

            return self::SUCCESS;
        }

        (new IngredientSeeder)->run(onlyMissing: true);
        app(UrduTexts::class)->fill();

        // One at a time, so an interrupted update continues where it stopped.
        foreach ($new as $slug) {
            (new DishSeeder)->run($images, [$slug]);
            Dish::firstWhere('slug', $slug)->update(['is_approved' => true, 'is_published' => true]);
            AppSetting::put(self::ADDED, $added = [...$added, $slug]);
        }

        ContentCache::flushAll();
        $this->components->info(count($new).' new dishes are live.');

        return self::SUCCESS;
    }
}
