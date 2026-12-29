<?php

namespace App\Filament\Resources\Categories\Tables;

use App\Filament\Resources\Categories\CategoryResource;
use App\Models\Category;
use App\Services\DishImageService;
use App\Support\ContentCache;
use Filament\Actions\BulkActionGroup;
use Filament\Actions\EditAction;
use Filament\Tables\Columns\ImageColumn;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Table;

class CategoriesTable
{
    public static function configure(Table $table): Table
    {
        return $table
            ->modifyQueryUsing(fn ($query) => $query->withCount('dishes'))
            ->defaultSort('sort_order')
            // Drag-and-drop writes sort_order with a query, bypassing model events.
            ->reorderable('sort_order')
            ->afterReordering(fn () => ContentCache::forget(ContentCache::CATEGORIES))
            ->columns([
                ImageColumn::make('thumbnail')
                    ->label('')
                    ->getStateUsing(fn (Category $record) => $record->image
                        ? app(DishImageService::class)->thumbnailUrl($record->image)
                        : null)
                    ->imageHeight(40)
                    ->extraImgAttributes(['class' => 'rounded-lg']),
                TextColumn::make('name_en')->label('Name')->searchable(),
                TextColumn::make('slug')->color('gray')->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('dishes_count')->label('Dishes')->badge()->sortable(),
                TextColumn::make('sort_order')->label('Order')->sortable(),
            ])
            ->recordActions([
                EditAction::make(),
                CategoryResource::deleteAction(),
            ])
            ->toolbarActions([
                BulkActionGroup::make([
                    CategoryResource::deleteBulkAction(),
                ]),
            ]);
    }
}
