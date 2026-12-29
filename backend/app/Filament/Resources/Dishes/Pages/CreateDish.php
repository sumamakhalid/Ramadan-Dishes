<?php

namespace App\Filament\Resources\Dishes\Pages;

use App\Filament\Resources\Dishes\DishResource;
use App\Filament\Support\ProcessesImageUploads;
use App\Support\ContentCache;
use Filament\Resources\Pages\CreateRecord;

class CreateDish extends CreateRecord
{
    use ProcessesImageUploads;

    protected static string $resource = DishResource::class;

    protected function imageDirectory(): string
    {
        return 'dishes';
    }

    protected function mutateFormDataBeforeCreate(array $data): array
    {
        return $this->processImage($data);
    }

    protected function afterCreate(): void
    {
        // Category links are saved after the dish's own `saved` event, so refresh counts now.
        ContentCache::forget(ContentCache::CATEGORIES);
    }

    protected function getRedirectUrl(): string
    {
        return $this->getResource()::getUrl('edit', ['record' => $this->getRecord()]);
    }
}
