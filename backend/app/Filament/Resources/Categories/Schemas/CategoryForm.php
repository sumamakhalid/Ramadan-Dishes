<?php

namespace App\Filament\Resources\Categories\Schemas;

use App\Filament\Support\Urdu;
use App\Services\DishImageService;
use Filament\Forms\Components\FileUpload;
use Filament\Forms\Components\TextInput;
use Filament\Schemas\Components\Grid;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Components\Utilities\Get;
use Filament\Schemas\Components\Utilities\Set;
use Filament\Schemas\Schema;
use Illuminate\Support\Str;

class CategoryForm
{
    public static function configure(Schema $schema): Schema
    {
        return $schema->components([
            Section::make('Names')->columnSpanFull()->schema([
                Grid::make(2)->schema([
                    TextInput::make('name_en')
                        ->label('Name (English)')
                        ->required()
                        ->maxLength(255)
                        ->live(onBlur: true)
                        // Fill the slug while it still matches the previous auto value.
                        ->afterStateUpdated(function (Get $get, Set $set, ?string $old, ?string $state) {
                            if (blank($get('slug')) || $get('slug') === Str::slug((string) $old)) {
                                $set('slug', Str::slug((string) $state));
                            }
                        }),
                    Urdu::input('name_ur')->label('Name (Urdu)')->maxLength(255),
                ]),
                Grid::make(2)->schema([
                    TextInput::make('slug')
                        ->required()
                        ->maxLength(255)
                        ->alphaDash()
                        ->unique(ignoreRecord: true)
                        ->helperText('Used in API URLs, e.g. /categories/{slug}/dishes'),
                    TextInput::make('sort_order')
                        ->numeric()
                        ->integer()
                        ->minValue(0)
                        ->default(0)
                        ->required(),
                ]),
            ]),
            Section::make('Image')->columnSpanFull()->schema([
                FileUpload::make('image')
                    ->image()
                    ->disk('public')
                    ->directory(DishImageService::UPLOAD_DIRECTORY)
                    ->maxSize(5120)
                    ->helperText('Resized to 1200×800 and a 400×300 thumbnail on save.'),
            ]),
        ]);
    }
}
