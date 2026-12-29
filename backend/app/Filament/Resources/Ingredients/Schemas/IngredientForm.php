<?php

namespace App\Filament\Resources\Ingredients\Schemas;

use App\Filament\Resources\Ingredients\IngredientResource;
use App\Filament\Support\Urdu;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Toggle;
use Filament\Schemas\Components\Grid;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Components\Utilities\Get;
use Filament\Schemas\Components\Utilities\Set;
use Filament\Schemas\Schema;
use Illuminate\Support\Str;

class IngredientForm
{
    public static function configure(Schema $schema): Schema
    {
        return $schema->components([
            Section::make()->columnSpanFull()->schema([
                Grid::make(2)->schema([
                    TextInput::make('name_en')
                        ->label('Name (English)')
                        ->required()
                        ->maxLength(255)
                        ->live(onBlur: true)
                        ->afterStateUpdated(function (Get $get, Set $set, ?string $old, ?string $state) {
                            if (blank($get('slug')) || $get('slug') === Str::slug((string) $old)) {
                                $set('slug', Str::slug((string) $state));
                            }
                        }),
                    Urdu::input('name_ur')->label('Name (Urdu)')->maxLength(255),
                ]),
                Grid::make(3)->schema([
                    TextInput::make('slug')->required()->maxLength(255)->alphaDash()->unique(ignoreRecord: true),
                    Select::make('group')->options(IngredientResource::GROUP_LABELS)->required()->native(false),
                    TextInput::make('icon')->maxLength(16)->helperText('An emoji, e.g. 🥚'),
                ]),
                Grid::make(2)->schema([
                    Toggle::make('is_common')
                        ->label('Common (quick-pick grid)')
                        ->helperText('Shown as a one-tap chip in the ingredient finder.'),
                    Toggle::make('is_pantry_staple')
                        ->label('Pantry staple')
                        ->helperText('Assumed to be in every kitchen (salt, oil, basic spices); never blocks a match.'),
                ]),
            ]),
        ]);
    }
}
