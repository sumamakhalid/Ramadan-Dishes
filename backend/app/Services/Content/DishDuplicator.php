<?php

namespace App\Services\Content;

use App\Models\Dish;
use App\Services\DishImageService;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

/**
 * Copies a dish with its categories, ingredients and steps as an unpublished draft.
 */
class DishDuplicator
{
    public function __construct(private readonly DishImageService $images) {}

    public function duplicate(Dish $original): Dish
    {
        $original->loadMissing(['categories', 'dishIngredients', 'steps']);

        return DB::transaction(function () use ($original) {
            $copy = $original->replicate(['view_count', 'image']);
            $copy->slug = $this->uniqueSlug($original->slug.'-copy');
            $copy->name_en = $original->name_en.' (Copy)';
            $copy->name_ur = $original->name_ur ? $original->name_ur.' (کاپی)' : null;
            $copy->is_published = false;
            $copy->is_approved = false;
            $copy->view_count = 0;
            // Each dish owns its image files, so deleting one never breaks the other.
            $copy->image = $this->copyImage($original->image, $copy->slug);
            $copy->save();

            $copy->categories()->sync($original->categories->pluck('id'));

            $copy->dishIngredients()->createMany($original->dishIngredients->map(fn ($row) => $row->only([
                'ingredient_id', 'quantity_en', 'quantity_ur', 'is_optional', 'sort_order',
            ]))->all());

            $copy->steps()->createMany($original->steps->map(fn ($step) => $step->only([
                'step_number', 'text_en', 'text_ur',
            ]))->all());

            return $copy;
        });
    }

    private function uniqueSlug(string $base): string
    {
        $slug = $base;
        $n = 2;

        while (Dish::where('slug', $slug)->exists()) {
            $slug = "{$base}-{$n}";
            $n++;
        }

        return $slug;
    }

    private function copyImage(?string $path, string $slug): ?string
    {
        $disk = Storage::disk('public');

        if (! $path || ! $disk->exists($path)) {
            return null;
        }

        $newPath = dirname($path).'/'.$slug.'.jpg';
        $disk->copy($path, $newPath);

        $thumb = $this->images->thumbnailPath($path);
        if ($disk->exists($thumb)) {
            $disk->copy($thumb, $this->images->thumbnailPath($newPath));
        }

        return $newPath;
    }
}
