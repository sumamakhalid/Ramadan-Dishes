<?php

namespace App\Filament\Widgets;

use App\Filament\Resources\Dishes\DishResource;
use App\Models\Dish;
use Filament\Tables\Columns\ImageColumn;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Table;
use Filament\Widgets\TableWidget;

class MostViewedDishes extends TableWidget
{
    protected static ?int $sort = 3;

    protected static ?string $heading = 'Top 10 most viewed dishes';

    public function table(Table $table): Table
    {
        return $table
            ->query(fn () => Dish::query()->shared()->orderByDesc('view_count')->orderBy('id')->limit(10))
            ->paginated(false)
            ->recordUrl(fn (Dish $record) => DishResource::getUrl('edit', ['record' => $record]))
            ->columns([
                ImageColumn::make('thumbnail')->label('')
                    ->getStateUsing(fn (Dish $record) => $record->thumbnailUrl())
                    ->imageHeight(36),
                TextColumn::make('name_en')->label('Dish'),
                TextColumn::make('view_count')->label('Views')->numeric()->alignEnd(),
            ]);
    }
}
