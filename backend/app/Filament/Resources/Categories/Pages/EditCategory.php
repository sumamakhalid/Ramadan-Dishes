<?php

namespace App\Filament\Resources\Categories\Pages;

use App\Filament\Resources\Categories\CategoryResource;
use App\Filament\Support\ProcessesImageUploads;
use Filament\Resources\Pages\EditRecord;

class EditCategory extends EditRecord
{
    use ProcessesImageUploads;

    protected static string $resource = CategoryResource::class;

    protected function imageDirectory(): string
    {
        return 'categories';
    }

    protected function getHeaderActions(): array
    {
        return [
            CategoryResource::deleteAction(),
        ];
    }

    protected function mutateFormDataBeforeSave(array $data): array
    {
        return $this->processImage($data, $this->record->image);
    }
}
