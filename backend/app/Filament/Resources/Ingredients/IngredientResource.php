<?php

namespace App\Filament\Resources\Ingredients;

use App\Filament\Resources\Ingredients\Pages\CreateIngredient;
use App\Filament\Resources\Ingredients\Pages\EditIngredient;
use App\Filament\Resources\Ingredients\Pages\ListIngredients;
use App\Filament\Resources\Ingredients\Schemas\IngredientForm;
use App\Filament\Resources\Ingredients\Tables\IngredientsTable;
use App\Filament\Support\DeleteGuard;
use App\Models\Ingredient;
use BackedEnum;
use Filament\Actions\DeleteAction;
use Filament\Actions\DeleteBulkAction;
use Filament\Resources\Resource;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;
use UnitEnum;

class IngredientResource extends Resource
{
    protected static ?string $model = Ingredient::class;

    /** Not what people saved for themselves. */
    public static function getEloquentQuery(): Builder
    {
        return parent::getEloquentQuery()->shared();
    }

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedShoppingCart;

    protected static string|UnitEnum|null $navigationGroup = 'Content';

    protected static ?int $navigationSort = 3;

    protected static ?string $recordTitleAttribute = 'name_en';

    public const GROUP_LABELS = [
        'basics' => 'Basics',
        'protein' => 'Protein',
        'vegetables' => 'Vegetables',
        'grains_dairy' => 'Grains & Dairy',
        'spices' => 'Spices',
        'other' => 'Other',
    ];

    public static function form(Schema $schema): Schema
    {
        return IngredientForm::configure($schema);
    }

    public static function table(Table $table): Table
    {
        return IngredientsTable::configure($table);
    }

    public static function deleteAction(): DeleteAction
    {
        return DeleteGuard::protect(
            DeleteAction::make(),
            fn (Ingredient $ingredient) => $ingredient->dishes()->exists(),
            'It is used in at least one dish. Ingredient in use:',
        );
    }

    public static function deleteBulkAction(): DeleteBulkAction
    {
        return DeleteGuard::protectBulk(
            DeleteBulkAction::make(),
            fn (Ingredient $ingredient) => $ingredient->dishes()->exists(),
            'They are used in dishes. Ingredients in use:',
        );
    }

    public static function getPages(): array
    {
        return [
            'index' => ListIngredients::route('/'),
            'create' => CreateIngredient::route('/create'),
            'edit' => EditIngredient::route('/{record}/edit'),
        ];
    }
}
