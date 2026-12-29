<?php

namespace App\Filament\Resources\Dishes\Pages;

use App\Filament\Resources\Dishes\DishResource;
use App\Filament\Support\ProcessesImageUploads;
use App\Support\ContentCache;
use Filament\Actions\DeleteAction;
use Filament\Resources\Pages\EditRecord;

class EditDish extends EditRecord
{
    use ProcessesImageUploads;

    protected static string $resource = DishResource::class;

    protected function imageDirectory(): string
    {
        return 'dishes';
    }

    protected function getHeaderActions(): array
    {
        return [
            DeleteAction::make(),
        ];
    }

    protected function mutateFormDataBeforeSave(array $data): array
    {
        return $this->processImage($data, $this->record->image);
    }

    protected function afterSave(): void
    {
        ContentCache::forget(ContentCache::CATEGORIES);
    }
}
