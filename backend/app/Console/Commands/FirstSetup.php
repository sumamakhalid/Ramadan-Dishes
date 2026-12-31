<?php

namespace App\Console\Commands;

use App\Models\AppSetting;
use App\Models\Dish;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;

#[Signature('app:first-setup')]
#[Description('Fill a new server once with the dishes, photos and admin account')]
class FirstSetup extends Command
{
    public const DONE = 'first_setup_done';

    /**
     * Execute the console command.
     */
    public function handle(): int
    {
        // Runs on every start; dishes changed or deleted by the admin must stay that way.
        if (AppSetting::whereKey(self::DONE)->exists()) {
            $this->components->info('This server is already set up.');

            return self::SUCCESS;
        }

        // Safe to repeat, so a setup that was interrupted continues on the next start.
        if ($this->call('db:seed', ['--force' => true]) !== self::SUCCESS) {
            return self::FAILURE;
        }

        Dish::all()->each->update(['is_approved' => true, 'is_published' => true]);
        AppSetting::put(self::DONE, true);

        $this->components->info(Dish::count().' dishes are live.');

        return self::SUCCESS;
    }
}
