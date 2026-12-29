<?php

namespace App\Filament\Resources\Ingredients\Tables;

use App\Filament\Resources\Ingredients\IngredientResource;
use Filament\Actions\BulkActionGroup;
use Filament\Actions\EditAction;
use Filament\Tables\Columns\IconColumn;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Filters\SelectFilter;
use Filament\Tables\Filters\TernaryFilter;
use Filament\Tables\Table;

class IngredientsTable
{
    public static function configure(Table $table): Table
    {
        return $table
            ->modifyQueryUsing(fn ($query) => $query->withCount('dishes'))
            ->defaultSort('name_en')
            ->columns([
                TextColumn::make('icon')->label(''),
                TextColumn::make('name_en')->label('Name')->searchable()->sortable(),
                TextColumn::make('group')
                    ->badge()
                    ->formatStateUsing(fn (string $state) => IngredientResource::GROUP_LABELS[$state] ?? $state)
                    ->sortable(),
                IconColumn::make('is_common')->label('Common')->boolean(),
                IconColumn::make('is_pantry_staple')->label('Staple')->boolean(),
                TextColumn::make('dishes_count')->label('Used in')->suffix(' dishes')->sortable(),
                TextColumn::make('slug')->color('gray')->toggleable(isToggledHiddenByDefault: true),
            ])
            ->filters([
                SelectFilter::make('group')->options(IngredientResource::GROUP_LABELS),
                TernaryFilter::make('is_common')->label('Common'),
                TernaryFilter::make('is_pantry_staple')->label('Pantry staple'),
            ])
            ->recordActions([
                EditAction::make(),
                IngredientResource::deleteAction(),
            ])
            ->toolbarActions([
                BulkActionGroup::make([
                    IngredientResource::deleteBulkAction(),
                ]),
            ]);
    }
}
