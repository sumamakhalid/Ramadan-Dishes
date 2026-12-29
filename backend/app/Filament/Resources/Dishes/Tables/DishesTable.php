<?php

namespace App\Filament\Resources\Dishes\Tables;

use App\Filament\Resources\Dishes\DishResource;
use App\Filament\Support\Urdu;
use App\Models\Dish;
use App\Services\Content\DishDuplicator;
use Filament\Actions\Action;
use Filament\Actions\BulkAction;
use Filament\Actions\BulkActionGroup;
use Filament\Actions\DeleteAction;
use Filament\Actions\DeleteBulkAction;
use Filament\Actions\EditAction;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\Toggle;
use Filament\Notifications\Notification;
use Filament\Schemas\Components\Utilities\Get;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Columns\ImageColumn;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Columns\ToggleColumn;
use Filament\Tables\Filters\SelectFilter;
use Filament\Tables\Filters\TernaryFilter;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;

class DishesTable
{
    public static function configure(Table $table): Table
    {
        return $table
            ->modifyQueryUsing(fn (Builder $query) => $query->with('categories'))
            ->defaultSort('updated_at', 'desc')
            ->columns([
                ImageColumn::make('thumbnail')
                    ->label('')
                    ->getStateUsing(fn (Dish $record) => $record->thumbnailUrl())
                    ->imageHeight(48)
                    ->extraImgAttributes(['class' => 'rounded-lg']),
                TextColumn::make('name_en')->label('Name')->searchable()->sortable(),
                Urdu::column('name_ur')->label('Urdu')->searchable()->toggleable(),
                TextColumn::make('categories.name_en')->label('Categories')->badge(),
                TextColumn::make('cuisine')->label('Country')->formatStateUsing(fn (string $state) => Dish::CUISINES[$state] ?? $state)->sortable(),
                TextColumn::make('total_time')
                    ->label('Total time')
                    ->getStateUsing(fn (Dish $record) => $record->totalTime())
                    ->suffix(' min')
                    ->sortable(query: fn (Builder $query, string $direction) => $query
                        ->orderByRaw('(prep_time + cook_time) '.($direction === 'desc' ? 'desc' : 'asc'))),
                TextColumn::make('difficulty')
                    ->badge()
                    ->formatStateUsing(fn (string $state) => DishResource::DIFFICULTIES[$state] ?? $state)
                    ->color(fn (string $state) => match ($state) {
                        'easy' => 'success',
                        'medium' => 'warning',
                        default => 'danger',
                    }),
                TextColumn::make('meals')->label('Ramadan')->badge()
                    ->getStateUsing(fn (Dish $record) => array_map(
                        fn (string $meal) => Dish::MEALS[$meal].($meal === 'iftar' && $record->iftar_type ? ': '.Dish::IFTAR_TYPES[$record->iftar_type] : ''),
                        $record->meals(),
                    )),
                ToggleColumn::make('is_published')->label('Published'),
                ToggleColumn::make('is_approved')->label('Approved'),
                TextColumn::make('view_count')->label('Views')->numeric()->sortable(),
                TextColumn::make('updated_at')->dateTime()->sortable()->toggleable(isToggledHiddenByDefault: true),
            ])
            ->filters([
                SelectFilter::make('categories')->relationship('categories', 'name_en')->multiple()->preload(),
                SelectFilter::make('cuisine')->label('Country')->options(Dish::CUISINES),
                TernaryFilter::make('is_published')->label('Published'),
                TernaryFilter::make('is_approved')->label('Approved'),
                TernaryFilter::make('is_sehri')->label('Sehri'),
                TernaryFilter::make('is_iftar')->label('Iftar'),
                SelectFilter::make('iftar_type')->label('Iftar type')->options(Dish::IFTAR_TYPES),
                TernaryFilter::make('image')->label('Photo')->nullable(),
                TernaryFilter::make('name_ur')->label('Urdu name')->nullable(),
                TernaryFilter::make('is_ai')->label('Written by AI'),
                TernaryFilter::make('is_vegetarian')->label('Vegetarian'),
                SelectFilter::make('difficulty')->options(DishResource::DIFFICULTIES),
            ])
            ->recordActions([
                EditAction::make(),
                Action::make('duplicate')
                    ->icon(Heroicon::OutlinedDocumentDuplicate)
                    ->color('gray')
                    ->requiresConfirmation()
                    ->modalDescription('Creates an unpublished copy with the same categories, ingredients and steps.')
                    ->action(function (Dish $record, Action $action) {
                        $copy = app(DishDuplicator::class)->duplicate($record);

                        Notification::make()->success()->title("Draft copy created: {$copy->name_en}")->send();
                        $action->redirect(DishResource::getUrl('edit', ['record' => $copy]));
                    }),
                DeleteAction::make(),
            ])
            ->toolbarActions([
                BulkActionGroup::make([
                    BulkAction::make('approve')
                        ->label('Approve and publish')
                        ->icon(Heroicon::OutlinedCheckBadge)
                        ->requiresConfirmation()
                        ->modalDescription('Only approve recipes you have checked. They also become visible in the app.')
                        ->action(fn (Collection $records) => $records->each->update(['is_approved' => true, 'is_published' => true]))
                        ->deselectRecordsAfterCompletion()
                        ->successNotificationTitle('Dishes approved'),
                    BulkAction::make('unapprove')
                        ->label('Remove approval')
                        ->icon(Heroicon::OutlinedXCircle)
                        ->requiresConfirmation()
                        ->action(fn (Collection $records) => $records->each->update(['is_approved' => false]))
                        ->deselectRecordsAfterCompletion()
                        ->successNotificationTitle('Approval removed'),
                    BulkAction::make('ramadan')
                        ->label('Set Ramadan meals')
                        ->icon(Heroicon::OutlinedMoon)
                        ->schema([
                            Toggle::make('is_sehri')->label('Sehri'),
                            Toggle::make('is_iftar')->label('Iftar')->live(),
                            Select::make('iftar_type')->label('Iftar type')->options(Dish::IFTAR_TYPES)->native(false)
                                ->visible(fn (Get $get) => (bool) $get('is_iftar'))
                                ->required(fn (Get $get) => (bool) $get('is_iftar')),
                        ])
                        ->action(fn (Collection $records, array $data) => $records->each->update([
                            'is_sehri' => $data['is_sehri'],
                            'is_iftar' => $data['is_iftar'],
                            'iftar_type' => $data['is_iftar'] ? $data['iftar_type'] : null,
                        ]))
                        ->deselectRecordsAfterCompletion()
                        ->successNotificationTitle('Ramadan meals saved'),
                    BulkAction::make('publish')
                        ->icon(Heroicon::OutlinedEye)
                        ->requiresConfirmation()
                        ->action(fn (Collection $records) => $records->each->update(['is_published' => true]))
                        ->deselectRecordsAfterCompletion()
                        ->successNotificationTitle('Dishes published'),
                    BulkAction::make('unpublish')
                        ->icon(Heroicon::OutlinedEyeSlash)
                        ->requiresConfirmation()
                        ->action(fn (Collection $records) => $records->each->update(['is_published' => false]))
                        ->deselectRecordsAfterCompletion()
                        ->successNotificationTitle('Dishes unpublished'),
                    DeleteBulkAction::make(),
                ]),
            ]);
    }
}
