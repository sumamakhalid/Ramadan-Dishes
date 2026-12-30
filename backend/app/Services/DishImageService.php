<?php

namespace App\Services;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Intervention\Image\Drivers\Gd\Driver as GdDriver;
use Intervention\Image\Format;
use Intervention\Image\ImageManager;

/**
 * Stores dish images on the public disk in two sizes.
 *
 * The `image` column holds the large version's path (e.g. "dishes/abc.jpg");
 * the thumbnail lives at the same filename under a "thumbs/" subfolder
 * ("dishes/thumbs/abc.jpg"). Category images follow the same convention.
 */
class DishImageService
{
    public const DIRECTORY = 'dishes';

    /** Raw admin uploads land here before being resized. */
    public const UPLOAD_DIRECTORY = 'uploads';

    public const LARGE_WIDTH = 1200;

    public const LARGE_HEIGHT = 800;

    public const THUMB_WIDTH = 400;

    public const THUMB_HEIGHT = 300;

    public function __construct(private readonly string $disk = 'public') {}

    /**
     * Resize an upload into large + thumbnail JPEGs and return the stored path.
     */
    public function store(UploadedFile|string $source, ?string $name = null, string $directory = self::DIRECTORY): string
    {
        $manager = ImageManager::usingDriver(GdDriver::class);
        $binary = $source instanceof UploadedFile ? $source->get() : Storage::disk($this->disk)->get($source);

        $filename = ($name ?? Str::random(20)).'.jpg';
        $largePath = $directory.'/'.$filename;

        $large = $manager->decodeBinary($binary)
            ->cover(self::LARGE_WIDTH, self::LARGE_HEIGHT)
            ->encodeUsingFormat(Format::JPEG, quality: 82);
        Storage::disk($this->disk)->put($largePath, $large->toString());

        $thumb = $manager->decodeBinary($binary)
            ->cover(self::THUMB_WIDTH, self::THUMB_HEIGHT)
            ->encodeUsingFormat(Format::JPEG, quality: 75);
        Storage::disk($this->disk)->put($this->thumbnailPath($largePath), $thumb->toString());

        return $largePath;
    }

    /** Stores a picture that ships with the code. */
    public function storeFile(string $file, string $name, string $directory = self::DIRECTORY): string
    {
        $staged = $directory.'/tmp-'.$name.'.jpg';
        Storage::disk($this->disk)->put($staged, file_get_contents($file));
        $path = $this->store($staged, $name, $directory);
        Storage::disk($this->disk)->delete($staged);

        return $path;
    }

    public function delete(?string $path): void
    {
        if ($path) {
            Storage::disk($this->disk)->delete([$path, $this->thumbnailPath($path)]);
        }
    }

    public function thumbnailPath(string $path): string
    {
        return dirname($path).'/thumbs/'.basename($path);
    }

    public function largeUrl(?string $path): ?string
    {
        return $path ? Storage::disk($this->disk)->url($path) : null;
    }

    /**
     * Every stored image gets a thumbnail (see store()), so the URL is derived
     * without touching the filesystem — this runs for every dish in a list.
     */
    public function thumbnailUrl(?string $path): ?string
    {
        return $path ? Storage::disk($this->disk)->url($this->thumbnailPath($path)) : null;
    }

    /**
     * Generate a simple branded placeholder (saffron background with a soft
     * pattern) for seeded dishes, so the app works without external image hosts.
     */
    public function storePlaceholder(string $slug, string $hexColor = '#E8772E', string $directory = self::DIRECTORY): string
    {
        $width = self::LARGE_WIDTH;
        $height = self::LARGE_HEIGHT;
        $canvas = imagecreatetruecolor($width, $height);

        [$r, $g, $b] = sscanf($hexColor, '#%02x%02x%02x');
        imagefill($canvas, 0, 0, imagecolorallocate($canvas, $r, $g, $b));

        // Light circular "plate" motif with a ring pattern; seeded by slug so each dish differs.
        mt_srand(crc32($slug));
        $light = imagecolorallocatealpha($canvas, 255, 248, 240, 90);
        for ($i = 0; $i < 14; $i++) {
            $size = mt_rand(60, 260);
            imagefilledellipse($canvas, mt_rand(0, $width), mt_rand(0, $height), $size, $size, $light);
        }
        $plate = imagecolorallocatealpha($canvas, 255, 248, 240, 30);
        imagefilledellipse($canvas, $width / 2, $height / 2, 460, 460, $plate);
        $rim = imagecolorallocatealpha($canvas, $r, $g, $b, 40);
        imagesetthickness($canvas, 12);
        imageellipse($canvas, $width / 2, $height / 2, 380, 380, $rim);
        mt_srand();

        $tmp = tempnam(sys_get_temp_dir(), 'dish');
        imagejpeg($canvas, $tmp, 85);

        $path = $this->storeFile($tmp, $slug, $directory);
        unlink($tmp);

        return $path;
    }
}
