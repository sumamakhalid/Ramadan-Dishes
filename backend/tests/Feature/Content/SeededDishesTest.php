<?php

namespace Tests\Feature\Content;

use App\Models\Dish;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class SeededDishesTest extends TestCase
{
    use RefreshDatabase;

    public function test_dishes_that_ship_with_the_app_are_drafts_until_approved(): void
    {
        Storage::fake('public');
        $this->seed(DatabaseSeeder::class);

        $dishes = Dish::all();
        $this->assertNotEmpty($dishes);
        $this->getJson('/api/v1/dishes')->assertJsonCount(0, 'data');

        foreach ($dishes as $dish) {
            // Its own photo, with the photographer named.
            $this->assertFileExists(database_path("seeders/data/photos/{$dish->slug}.jpg"));
            Storage::disk('public')->assertExists([$dish->image, 'dishes/thumbs/'.basename($dish->image)]);
            $this->get('/credits')->assertSee($dish->name_en);
        }

        $dishes->each->update(['is_approved' => true, 'is_published' => true, 'image' => 'dishes/from-admin.jpg']);
        // Seeding again changes neither the approval nor a photo from the admin panel.
        $this->seed(DatabaseSeeder::class);
        foreach (['sehri', 'iftar'] as $meal) {
            $this->getJson("/api/v1/dishes?meal={$meal}&per_page=100")->assertJsonPath('meta.total', $dishes->where("is_{$meal}", true)->count());
        }
        $this->assertSame(['dishes/from-admin.jpg'], Dish::distinct()->pluck('image')->all());
    }
}
