<?php

namespace Tests\Feature\Admin;

use App\Filament\Resources\Dishes\Pages\CreateDish;
use App\Filament\Resources\Dishes\Pages\EditDish;
use App\Filament\Resources\Dishes\Pages\ListDishes;
use App\Models\Category;
use App\Models\Dish;
use App\Models\Ingredient;
use App\Services\Content\DishDuplicator;
use Filament\Actions\Testing\TestAction;
use Filament\Forms\Components\Repeater;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Livewire\Livewire;

class DishAdminTest extends AdminTestCase
{
    private Category $lunch;

    private Ingredient $egg;

    private Ingredient $onion;

    protected function setUp(): void
    {
        parent::setUp();

        Repeater::fake();
        $this->lunch = Category::factory()->create(['slug' => 'lunch', 'name_en' => 'Lunch']);
        $this->egg = Ingredient::factory()->create(['slug' => 'egg', 'name_en' => 'Egg']);
        $this->onion = Ingredient::factory()->create(['slug' => 'onion', 'name_en' => 'Onion']);
    }

    private function validForm(array $overrides = []): array
    {
        return array_merge([
            'name_en' => 'Masala Omelette',
            'slug' => 'masala-omelette',
            'description_en' => 'Spicy desi omelette.',
            'categories' => [$this->lunch->id],
            'is_vegetarian' => false,
            'is_published' => true,
            'is_approved' => true,
            'prep_time' => 5,
            'cook_time' => 10,
            'servings' => 2,
            'difficulty' => 'easy',
            'spice_level' => 2,
            'dishIngredients' => [
                ['ingredient_id' => $this->egg->id, 'quantity_en' => '3', 'is_optional' => false],
                ['ingredient_id' => $this->onion->id, 'quantity_en' => '1 small', 'is_optional' => true],
            ],
            'steps' => [
                ['text_en' => 'Whisk the eggs.'],
                ['text_en' => 'Cook in a hot pan.'],
            ],
        ], $overrides);
    }

    public function test_admin_can_create_a_dish_that_appears_in_the_api(): void
    {
        $this->getJson('/api/v1/categories')->assertJsonPath('data.0.dish_count', 0);

        Livewire::test(CreateDish::class)
            ->fillForm($this->validForm())
            ->call('create')
            ->assertHasNoFormErrors();

        $dish = Dish::where('slug', 'masala-omelette')->firstOrFail();
        $this->assertSame(2, $dish->dishIngredients()->count());
        $this->assertSame([1, 2], $dish->steps()->pluck('step_number')->all());

        $this->getJson('/api/v1/dishes/masala-omelette')
            ->assertOk()
            ->assertJsonPath('data.name', 'Masala Omelette')
            ->assertJsonPath('data.categories.0.slug', 'lunch')
            ->assertJsonPath('data.ingredients.0.slug', 'egg')
            ->assertJsonPath('data.ingredients.1.is_optional', true)
            ->assertJsonPath('data.steps.1.text', 'Cook in a hot pan.');

        // Cached category counts were refreshed after the category links were saved.
        $this->getJson('/api/v1/categories')->assertJsonPath('data.0.dish_count', 1);

        $this->postJson('/api/v1/dishes/match', ['ingredient_ids' => [$this->egg->id]])
            ->assertJsonPath('data.can_make.0.slug', 'masala-omelette');
    }

    public function test_dish_requires_category_ingredient_and_step(): void
    {
        Livewire::test(CreateDish::class)
            ->fillForm($this->validForm([
                'categories' => [],
                'dishIngredients' => [],
                'steps' => [],
            ]))
            ->call('create')
            ->assertHasFormErrors(['categories', 'dishIngredients', 'steps']);

        $this->assertSame(0, Dish::count());
    }

    public function test_uploaded_image_is_resized_into_large_and_thumbnail(): void
    {
        Storage::fake('public');

        Livewire::test(CreateDish::class)
            ->fillForm($this->validForm(['image' => UploadedFile::fake()->image('photo.jpg', 2000, 1500)]))
            ->call('create')
            ->assertHasNoFormErrors();

        $dish = Dish::where('slug', 'masala-omelette')->firstOrFail();
        $this->assertStringStartsWith('dishes/masala-omelette-', $dish->image);

        $disk = Storage::disk('public');
        $this->assertSame([1200, 800], array_slice(getimagesize($disk->path($dish->image)), 0, 2));
        $this->assertSame([400, 300], array_slice(getimagesize($disk->path('dishes/thumbs/'.basename($dish->image))), 0, 2));
        $this->assertSame([], $disk->files('uploads'), 'Raw upload should be removed');
    }

    public function test_picture_kept_in_the_database_survives_an_edit_and_is_removed_when_replaced(): void
    {
        config(['filesystems.disks.public' => ['driver' => 'database', 'url' => 'http://localhost/media']]);
        Storage::forgetDisk('public');
        $disk = Storage::disk('public');

        Livewire::test(CreateDish::class)
            ->fillForm($this->validForm(['image' => UploadedFile::fake()->image('photo.jpg', 2000, 1500)]))
            ->call('create')
            ->assertHasNoFormErrors();
        $dish = Dish::where('slug', 'masala-omelette')->firstOrFail();
        $first = $dish->image;
        $this->assertSame([$first, 'dishes/thumbs/'.basename($first)], $disk->allFiles());

        Livewire::test(EditDish::class, ['record' => $dish->getRouteKey()])
            ->fillForm(['name_en' => 'Desi Omelette'])
            ->call('save')
            ->assertHasNoFormErrors();
        $this->assertSame($first, $dish->refresh()->image);

        Livewire::test(EditDish::class, ['record' => $dish->getRouteKey()])
            ->fillForm(['image' => [UploadedFile::fake()->image('better.jpg', 1600, 1200)]])
            ->call('save')
            ->assertHasNoFormErrors();
        $this->assertNotSame($first, $dish->refresh()->image);
        $this->assertSame([$dish->image, 'dishes/thumbs/'.basename($dish->image)], $disk->allFiles());
    }

    public function test_reordering_steps_renumbers_them(): void
    {
        $dish = $this->makeDish([$this->egg], [$this->lunch]);
        $dish->steps()->createMany([
            ['step_number' => 1, 'text_en' => 'First'],
            ['step_number' => 2, 'text_en' => 'Second'],
        ]);

        Livewire::test(EditDish::class, ['record' => $dish->getRouteKey()])
            ->fillForm(['steps' => [
                ['text_en' => 'Second'],
                ['text_en' => 'First'],
                ['text_en' => 'Third'],
            ]])
            ->call('save')
            ->assertHasNoFormErrors();

        $this->assertSame(
            [1 => 'Second', 2 => 'First', 3 => 'Third'],
            $dish->steps()->pluck('text_en', 'step_number')->all(),
        );
    }

    public function test_duplicate_creates_an_unpublished_copy(): void
    {
        $dish = $this->makeDish([$this->egg, [$this->onion, true]], [$this->lunch], [
            'slug' => 'anda-paratha', 'name_en' => 'Anda Paratha', 'view_count' => 99,
        ]);
        $dish->steps()->create(['step_number' => 1, 'text_en' => 'Cook.']);

        Livewire::test(ListDishes::class)->callTableAction('duplicate', $dish);

        $copy = Dish::where('slug', 'anda-paratha-copy')->firstOrFail();
        $this->assertFalse($copy->is_published);
        $this->assertSame(0, $copy->view_count);
        $this->assertSame('Anda Paratha (Copy)', $copy->name_en);
        $this->assertSame([$this->lunch->id], $copy->categories->pluck('id')->all());
        $this->assertSame(2, $copy->dishIngredients()->count());
        $this->assertTrue((bool) $copy->dishIngredients()->where('ingredient_id', $this->onion->id)->value('is_optional'));
        $this->assertSame(1, $copy->steps()->count());

        // A second copy gets its own slug.
        Livewire::test(ListDishes::class)->callTableAction('duplicate', $dish);
        $this->assertTrue(Dish::where('slug', 'anda-paratha-copy-2')->exists());
    }

    public function test_bulk_publish_and_unpublish(): void
    {
        $dishes = collect([$this->makeDish(), $this->makeDish()]);

        Livewire::test(ListDishes::class)->callTableBulkAction('unpublish', $dishes);
        $this->assertSame(0, Dish::published()->count());

        Livewire::test(ListDishes::class)->callTableBulkAction('publish', $dishes);
        $this->assertSame(2, Dish::published()->count());
    }

    public function test_ramadan_fields_source_and_approval_are_saved(): void
    {
        $form = ['is_sehri' => true, 'is_iftar' => true, 'is_approved' => true, 'source_name' => 'Ammi', 'source_url' => 'https://example.com', 'name_ur' => 'آملیٹ'];

        Livewire::test(CreateDish::class)
            ->fillForm($this->validForm($form))
            ->call('create')
            ->assertHasFormErrors(['iftar_type' => 'required'])
            ->fillForm(['iftar_type' => 'snack'])
            ->call('create')
            ->assertHasNoFormErrors();

        $dish = Dish::where('slug', 'masala-omelette')->firstOrFail();
        $this->assertSame([...$form, 'iftar_type' => 'snack'], $dish->only([...array_keys($form), 'iftar_type']));
    }

    public function test_new_and_copied_dishes_wait_for_approval(): void
    {
        Livewire::test(CreateDish::class)->assertSchemaStateSet(['is_approved' => false]);

        $dish = $this->makeDish([$this->egg], [$this->lunch]);
        $this->assertFalse(app(DishDuplicator::class)->duplicate($dish)->is_approved);
    }

    public function test_bulk_approve_and_set_ramadan_meals(): void
    {
        $dishes = collect([
            $this->makeDish(attributes: ['is_approved' => false, 'is_published' => false]),
            $this->makeDish(attributes: ['is_approved' => false, 'is_published' => false]),
        ]);
        $this->getJson('/api/v1/dishes')->assertJsonCount(0, 'data');

        Livewire::test(ListDishes::class)->selectTableRecords($dishes)->callAction(TestAction::make('approve')->table()->bulk());
        Livewire::test(ListDishes::class)->selectTableRecords($dishes)
            ->callAction(TestAction::make('ramadan')->table()->bulk(), ['is_sehri' => false, 'is_iftar' => true, 'iftar_type' => 'main'])
            ->assertHasNoFormErrors();
        $this->getJson('/api/v1/dishes?meal=iftar&iftar_type=main')->assertJsonCount(2, 'data');

        Livewire::test(ListDishes::class)->selectTableRecords($dishes)->callAction(TestAction::make('unapprove')->table()->bulk());
        $this->getJson('/api/v1/dishes')->assertJsonCount(0, 'data');
    }
}
