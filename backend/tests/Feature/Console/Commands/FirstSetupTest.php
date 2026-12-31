<?php

namespace Tests\Feature\Console\Commands;

use App\Models\Dish;
use App\Models\User;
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
}
