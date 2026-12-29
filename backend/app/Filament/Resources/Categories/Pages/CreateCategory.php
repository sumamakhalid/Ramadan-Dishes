<?php

namespace App\Filament\Resources\Categories\Pages;

use App\Filament\Resources\Categories\CategoryResource;
use App\Filament\Support\ProcessesImageUploads;
use Filament\Resources\Pages\CreateRecord;

class CreateCategory extends CreateRecord
{
    use ProcessesImageUploads;

    protected static string $resource = CategoryResource::class;

    protected function imageDirectory(): string
    {
        return 'categories';
    }

    protected function mutateFormDataBeforeCreate(array $data): array
    {
        return $this->processImage($data);
    }
}
