<?php

namespace Tests\Feature\Admin;

use App\Filament\Resources\Categories\CategoryResource;
use App\Filament\Resources\Dishes\DishResource;
use App\Filament\Resources\Ingredients\IngredientResource;
use App\Filament\Resources\Users\UserResource;
use App\Models\Category;
use App\Models\Ingredient;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Concerns\BuildsDishes;
use Tests\TestCase;

class AdminAccessTest extends TestCase
{
    use BuildsDishes, RefreshDatabase;

    public function test_guests_are_redirected_to_the_admin_login(): void
    {
        $this->get('/admin')->assertRedirect('/admin/login');
        $this->get('/admin/login')->assertOk();
    }

    public function test_non_admin_users_are_blocked(): void
    {
        $this->actingAs(User::factory()->create(['is_admin' => false]));

        $this->get('/admin')->assertForbidden();
        $this->get('/admin/dishes')->assertForbidden();
    }

    public function test_admins_can_open_every_page(): void
    {
        $admin = User::factory()->admin()->create();
        $dish = $this->makeDish([Ingredient::factory()->create()], [Category::factory()->create()]);
        $user = User::factory()->create();

        $this->actingAs($admin);

        foreach ([
            '/admin',
            DishResource::getUrl('index'),
            DishResource::getUrl('create'),
            DishResource::getUrl('edit', ['record' => $dish]),
            CategoryResource::getUrl('index'),
            CategoryResource::getUrl('create'),
            CategoryResource::getUrl('edit', ['record' => $dish->categories->first()]),
            IngredientResource::getUrl('index'),
            IngredientResource::getUrl('create'),
            UserResource::getUrl('index'),
            UserResource::getUrl('view', ['record' => $user]),
            UserResource::getUrl('edit', ['record' => $user]),
        ] as $url) {
            $this->get($url)->assertOk();
        }
    }

    public function test_non_numeric_record_ids_are_not_found(): void
    {
        $this->actingAs(User::factory()->admin()->create());

        foreach (['/admin/users/abc', '/admin/users/abc/edit', '/admin/ingredients/abc/edit'] as $url) {
            $this->get($url)->assertNotFound();
        }
    }
}
