<?php

namespace App\Services;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Intervention\Image\Drivers\Gd\Driver as GdDriver;
use Intervention\Image\Format;
use Intervention\Image\ImageManager;

/**
 * Stores user avatars as 400x400 JPEGs on the public disk.
 */
class AvatarService
{
    private const SIZE = 400;

    public function store(UploadedFile $file): string
    {
        $encoded = ImageManager::usingDriver(GdDriver::class)
            ->decodeBinary($file->get())
            ->cover(self::SIZE, self::SIZE)
            ->encodeUsingFormat(Format::JPEG, quality: 80);

        $path = 'avatars/'.Str::random(32).'.jpg';
        Storage::disk('public')->put($path, $encoded->toString());

        return $path;
    }

    /** Deletes a stored avatar; external URLs (e.g. Google photos) are left alone. */
    public function delete(?string $path): void
    {
        if ($path && ! str_starts_with($path, 'http')) {
            Storage::disk('public')->delete($path);
        }
    }
}
