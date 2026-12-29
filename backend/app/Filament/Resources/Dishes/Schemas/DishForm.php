<?php

namespace App\Filament\Resources\Dishes\Schemas;

use App\Filament\Resources\Dishes\DishResource;
use App\Filament\Support\Urdu;
use App\Models\Dish;
use App\Models\Ingredient;
use App\Services\DishImageService;
use Filament\Forms\Components\FileUpload;
use Filament\Forms\Components\Repeater;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Toggle;
use Filament\Schemas\Components\Grid;
use Filament\Schemas\Components\Tabs;
use Filament\Schemas\Components\Tabs\Tab;
use Filament\Schemas\Components\Utilities\Get;
use Filament\Schemas\Components\Utilities\Set;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use Illuminate\Support\Str;

class DishForm
{
    public static function configure(Schema $schema): Schema
    {
        return $schema->components([
            Tabs::make('Dish')
                ->columnSpanFull()
                ->persistTabInQueryString()
                ->tabs([
                    self::basicTab(),
                    self::ramadanTab(),
                    self::detailsTab(),
                    self::imageTab(),
                    self::ingredientsTab(),
                    self::stepsTab(),
                ]),
        ]);
    }

    private static function basicTab(): Tab
    {
        return Tab::make('Basic')->icon(Heroicon::OutlinedInformationCircle)->schema([
            Grid::make(2)->schema([
                TextInput::make('name_en')
                    ->label('Name (English)')
                    ->required()
                    ->maxLength(255)
                    ->live(onBlur: true)
                    // Keep the slug in sync until it is edited by hand.
                    ->afterStateUpdated(function (Get $get, Set $set, ?string $old, ?string $state) {
                        if (blank($get('slug')) || $get('slug') === Str::slug((string) $old)) {
                            $set('slug', Str::slug((string) $state));
                        }
                    }),
                Urdu::input('name_ur')->label('Name (Urdu)')->maxLength(255),
                Textarea::make('description_en')->label('Description (English)')->required()->rows(3)->maxLength(1000),
                Urdu::textarea('description_ur')->label('Description (Urdu)')->rows(3)->maxLength(1000),
            ]),
            Grid::make(2)->schema([
                TextInput::make('slug')
                    ->required()
                    ->maxLength(255)
                    ->alphaDash()
                    ->unique(ignoreRecord: true)
                    ->helperText('Used in API URLs: /dishes/{slug}'),
                Select::make('categories')
                    ->relationship('categories', 'name_en')
                    ->multiple()
                    ->preload()
                    ->required()
                    ->minItems(1),
            ]),
            Grid::make(2)->schema([
                Select::make('cuisine')->label('Country')->options(Dish::CUISINES)->required()->default('pakistani')->native(false)
                    ->helperText('Used for "For you" in the app.'),
                Select::make('foods')->label('Food types')->options(Dish::FOODS)->multiple(),
            ]),
            Grid::make(3)->schema([
                Toggle::make('is_vegetarian')->label('Vegetarian'),
                Toggle::make('is_published')->label('Published')->default(true)
                    ->helperText('Drafts are hidden from the app.'),
                Toggle::make('is_approved')->label('Approved')
                    ->helperText('You have checked the recipe. Only approved dishes appear in Ramadan lists and ingredient search.'),
            ]),
        ]);
    }

    private static function ramadanTab(): Tab
    {
        return Tab::make('Ramadan and source')->icon(Heroicon::OutlinedMoon)->schema([
            Grid::make(3)->schema([
                Toggle::make('is_sehri')->label('Sehri'),
                Toggle::make('is_iftar')->label('Iftar')->live(),
                Select::make('iftar_type')->label('Iftar type')->options(Dish::IFTAR_TYPES)->native(false)
                    ->visible(fn (Get $get) => (bool) $get('is_iftar'))
                    ->required(fn (Get $get) => (bool) $get('is_iftar')),
            ]),
            Grid::make(2)->schema([
                TextInput::make('source_name')->label('Recipe source')->maxLength(255)
                    ->requiredWith('source_url')
                    ->helperText('Shown as the credit in the app.'),
                TextInput::make('source_url')->label('Source link')->url()->maxLength(500),
            ]),
        ]);
    }

    private static function detailsTab(): Tab
    {
        return Tab::make('Details')->icon(Heroicon::OutlinedClock)->schema([
            Grid::make(3)->schema([
                TextInput::make('prep_time')->label('Prep time')->suffix('min')
                    ->numeric()->integer()->minValue(0)->maxValue(1440)->required()->default(10),
                TextInput::make('cook_time')->label('Cook time')->suffix('min')
                    ->numeric()->integer()->minValue(0)->maxValue(1440)->required()->default(20),
                TextInput::make('servings')
                    ->numeric()->integer()->minValue(1)->maxValue(50)->required()->default(4),
            ]),
            Grid::make(2)->schema([
                Select::make('difficulty')->options(DishResource::DIFFICULTIES)->required()->default('easy')->native(false),
                Select::make('spice_level')->label('Spice level')->options(DishResource::SPICE_LEVELS)
                    ->required()->default(1)->native(false),
            ]),
        ]);
    }

    private static function imageTab(): Tab
    {
        return Tab::make('Image')->icon(Heroicon::OutlinedPhoto)->schema([
            FileUpload::make('image')
                ->image()
                ->disk('public')
                ->directory(DishImageService::UPLOAD_DIRECTORY)
                ->maxSize(8192)
                ->imagePreviewHeight('320')
                ->helperText('JPG, PNG or WebP up to 8 MB. Saved as a 1200×800 large image and a 400×300 thumbnail.'),
        ]);
    }

    private static function ingredientsTab(): Tab
    {
        return Tab::make('Ingredients')->icon(Heroicon::OutlinedShoppingCart)->schema([
            Repeater::make('dishIngredients')
                ->label('Ingredients')
                ->relationship()
                ->orderColumn('sort_order')
                ->reorderable()
                ->collapsible()
                ->minItems(1)
                ->required()
                ->addActionLabel('Add ingredient')
                ->itemLabel(fn (array $state) => self::ingredientLabel($state['ingredient_id'] ?? null))
                ->schema([
                    Select::make('ingredient_id')
                        ->label('Ingredient')
                        ->relationship('ingredient', 'name_en')
                        ->searchable(['name_en', 'slug'])
                        ->preload()
                        ->required()
                        ->distinct()
                        ->disableOptionsWhenSelectedInSiblingRepeaterItems()
                        ->live()
                        ->columnSpanFull(),
                    TextInput::make('quantity_en')->label('Quantity (English)')->required()->maxLength(100)
                        ->placeholder('2 cups'),
                    Urdu::input('quantity_ur')->label('Quantity (Urdu)')->maxLength(100)
                        ->placeholder('2 کپ'),
                    Toggle::make('is_optional')->label('Optional (does not count when matching)'),
                ]),
        ]);
    }

    private static function stepsTab(): Tab
    {
        return Tab::make('Steps')->icon(Heroicon::OutlinedListBullet)->schema([
            Repeater::make('steps')
                ->relationship()
                // step_number is rewritten 1..n from the order on every save.
                ->orderColumn('step_number')
                ->reorderable()
                ->collapsible()
                ->minItems(1)
                ->required()
                ->addActionLabel('Add step')
                ->itemLabel(fn (array $state) => Str::limit((string) ($state['text_en'] ?? 'New step'), 60))
                ->schema([
                    Textarea::make('text_en')->label('Step (English)')->required()->rows(3)->maxLength(2000),
                    Urdu::textarea('text_ur')->label('Step (Urdu)')->rows(3)->maxLength(2000),
                ]),
        ]);
    }

    private static function ingredientLabel(mixed $ingredientId): ?string
    {
        if (! $ingredientId) {
            return 'New ingredient';
        }

        // once() avoids a query per repeater item on every render.
        $names = once(fn () => Ingredient::shared()->pluck('name_en', 'id'));

        return $names[$ingredientId] ?? null;
    }
}
