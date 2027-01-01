<?php

namespace Tests\Feature\Console\Commands;

use App\Console\Commands\FirstSetup;
use App\Models\AppSetting;
use App\Models\Dish;
use App\Models\Ingredient;
use App\Models\User;
use Database\Seeders\DishSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class FirstSetupTest extends TestCase
{
    use RefreshDatabase;

    public function test_it_fills_a_new_server_once_and_keeps_later_changes(): void
    {
        Storage::fake('public');
        config(['ramadandishes.admin' => ['name' => 'Admin', 'email' => 'owner@example.com', 'password' => 'a-long-test-password']]);

        $this->artisan('app:first-setup')->assertSuccessful();

        $total = Dish::count();
        $this->assertGreaterThan(0, $total);
        $this->assertSame($total, Dish::where('is_published', true)->where('is_approved', true)->whereNotNull('image')->count());
        $this->assertTrue(User::firstWhere('email', 'owner@example.com')->is_admin);

        $dish = Dish::first();
        $dish->update(['name_en' => 'Changed by the admin', 'is_published' => false]);
        Dish::whereKeyNot($dish->id)->first()->delete();

        $this->artisan('app:first-setup')->assertSuccessful();

        $this->assertSame($total - 1, Dish::count());
        $this->assertSame('Changed by the admin', $dish->fresh()->name_en);
        $this->assertFalse($dish->fresh()->is_published);
    }

    public function test_an_update_adds_only_the_new_dishes(): void
    {
        Storage::fake('public');
        $this->artisan('app:first-setup')->assertSuccessful();

        // Like a server that was set up before the update.
        $slugs = DishSeeder::slugs();
        $new = array_slice($slugs, FirstSetup::FIRST_DISHES);
        $this->assertNotEmpty($new);
        AppSetting::find(FirstSetup::ADDED)->delete();
        Dish::whereIn('slug', $new)->get()->each->delete();
        Dish::firstWhere('slug', $slugs[0])->update(['name_en' => 'Changed by the admin']);
        Dish::firstWhere('slug', $slugs[1])->delete();
        Ingredient::firstWhere('slug', 'salt')->update(['name_en' => 'Pink salt']);

        $this->artisan('app:first-setup')->assertSuccessful();

        $this->assertSame(count($new), Dish::whereIn('slug', $new)->where('is_published', true)->where('is_approved', true)->whereNotNull('image')->count());
        $this->assertSame('Changed by the admin', Dish::firstWhere('slug', $slugs[0])->name_en);
        $this->assertNull(Dish::firstWhere('slug', $slugs[1]));
        $this->assertSame('Pink salt', Ingredient::firstWhere('slug', 'salt')->name_en);

        // A new dish the admin deletes stays deleted.
        Dish::firstWhere('slug', $new[0])->delete();
        $this->artisan('app:first-setup')->assertSuccessful();
        $this->assertNull(Dish::firstWhere('slug', $new[0]));
    }
}
