<?php

namespace App\Filament\Widgets;

use App\Filament\Resources\Dishes\DishResource;
use App\Models\Dish;
use Filament\Tables\Columns\ImageColumn;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Table;
use Filament\Widgets\TableWidget;

class MostFavoritedDishes extends TableWidget
{
    protected static ?int $sort = 4;

    protected static ?string $heading = 'Top 10 most favorited dishes';

    public function table(Table $table): Table
    {
        return $table
            ->query(fn () => Dish::query()->shared()
                ->withCount('favoritedBy as favorites_count')
                ->orderByDesc('favorites_count')
                ->orderByDesc('view_count')
                ->limit(10))
            ->paginated(false)
            ->recordUrl(fn (Dish $record) => DishResource::getUrl('edit', ['record' => $record]))
            ->columns([
                ImageColumn::make('thumbnail')->label('')
                    ->getStateUsing(fn (Dish $record) => $record->thumbnailUrl())
                    ->imageHeight(36),
                TextColumn::make('name_en')->label('Dish'),
                TextColumn::make('favorites_count')->label('Favorites')->numeric()->alignEnd(),
            ]);
    }
}
