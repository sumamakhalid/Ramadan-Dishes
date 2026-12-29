<?php

namespace Tests\Feature\Admin;

use App\Filament\Resources\Categories\Pages\EditCategory;
use App\Filament\Resources\Categories\Pages\ListCategories;
use App\Filament\Resources\Ingredients\Pages\ListIngredients;
use App\Models\Category;
use App\Models\Ingredient;
use Filament\Actions\DeleteAction;
use Livewire\Livewire;

class DeletionProtectionTest extends AdminTestCase
{
    public function test_category_with_dishes_cannot_be_deleted(): void
    {
        $category = Category::factory()->create();
        $this->makeDish(categories: [$category]);

        Livewire::test(ListCategories::class)
            ->callTableAction('delete', $category)
            ->assertNotified('Cannot delete');

        Livewire::test(EditCategory::class, ['record' => $category->getRouteKey()])
            ->callAction(DeleteAction::class)
            ->assertNotified('Cannot delete');

        $this->assertModelExists($category);
    }

    public function test_empty_category_can_be_deleted(): void
    {
        $category = Category::factory()->create();

        Livewire::test(ListCategories::class)->callTableAction('delete', $category);

        $this->assertModelMissing($category);
    }

    public function test_bulk_delete_is_blocked_if_any_category_has_dishes(): void
    {
        $used = Category::factory()->create();
        $empty = Category::factory()->create();
        $this->makeDish(categories: [$used]);

        Livewire::test(ListCategories::class)
            ->callTableBulkAction('delete', [$used, $empty])
            ->assertNotified('Cannot delete');

        $this->assertModelExists($used);
        $this->assertModelExists($empty);
    }

    public function test_ingredient_used_in_a_dish_cannot_be_deleted(): void
    {
        $used = Ingredient::factory()->create();
        $unused = Ingredient::factory()->create();
        $this->makeDish([$used]);

        Livewire::test(ListIngredients::class)
            ->callTableAction('delete', $used)
            ->assertNotified('Cannot delete');
        $this->assertModelExists($used);

        Livewire::test(ListIngredients::class)->callTableAction('delete', $unused);
        $this->assertModelMissing($unused);
    }

    public function test_category_changes_clear_the_api_cache(): void
    {
        $category = Category::factory()->create(['name_en' => 'Old', 'slug' => 'old']);
        $this->getJson('/api/v1/categories')->assertJsonPath('data.0.name', 'Old');

        Livewire::test(EditCategory::class, ['record' => $category->getRouteKey()])
            ->fillForm(['name_en' => 'Brunch'])
            ->call('save')
            ->assertHasNoFormErrors();

        $this->getJson('/api/v1/categories')->assertJsonPath('data.0.name', 'Brunch');
    }

    public function test_reordering_categories_clears_the_api_cache(): void
    {
        $a = Category::factory()->create(['slug' => 'a', 'sort_order' => 1]);
        $b = Category::factory()->create(['slug' => 'b', 'sort_order' => 2]);
        $this->getJson('/api/v1/categories')->assertJsonPath('data.0.slug', 'a');

        Livewire::test(ListCategories::class)->call('reorderTable', [$b->getKey(), $a->getKey()]);

        $this->getJson('/api/v1/categories')->assertJsonPath('data.0.slug', 'b');
    }
}
