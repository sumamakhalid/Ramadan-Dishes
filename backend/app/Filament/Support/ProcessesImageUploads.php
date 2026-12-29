<?php

namespace App\Filament\Support;

use App\Services\DishImageService;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

/**
 * For Create/Edit pages with an `image` FileUpload.
 *
 * The upload lands in "uploads/" as-is; on save we resize it into the large +
 * thumbnail pair (DishImageService), drop the raw upload and remove the
 * previous image's files when it was replaced or cleared.
 */
trait ProcessesImageUploads
{
    abstract protected function imageDirectory(): string;

    protected function processImage(array $data, ?string $previous = null): array
    {
        $images = app(DishImageService::class);
        $current = $data['image'] ?? null;

        if ($current && str_starts_with($current, DishImageService::UPLOAD_DIRECTORY.'/')) {
            $name = Str::slug($data['slug'] ?? 'image').'-'.Str::lower(Str::random(6));
            $data['image'] = $images->store($current, $name, $this->imageDirectory());
            Storage::disk('public')->delete($current);
        }

        if ($previous && $previous !== $data['image']) {
            $images->delete($previous);
        }

        return $data;
    }
}
