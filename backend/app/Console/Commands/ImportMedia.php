<?php

namespace App\Console\Commands;

use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Storage;

#[Signature('app:import-media {path : Folder whose files are copied to the public disk}')]
#[Description('Fill an empty public disk with the pictures that ship with the app')]
class ImportMedia extends Command
{
    /**
     * Execute the console command.
     */
    public function handle(): int
    {
        $path = $this->argument('path');

        if (! File::isDirectory($path)) {
            $this->components->error("Folder not found: {$path}");

            return self::FAILURE;
        }

        $disk = Storage::disk('public');

        // Runs on every start; pictures replaced or deleted since must stay that way.
        if ($disk->allFiles() !== []) {
            $this->components->info('The public disk already has files, nothing imported.');

            return self::SUCCESS;
        }

        $files = File::allFiles($path);

        // All or nothing, so an interrupted import is retried on the next start.
        DB::transaction(function () use ($files, $disk) {
            foreach ($files as $file) {
                $disk->put($file->getRelativePathname(), $file->getContents());
            }
        });

        $this->components->info(count($files).' files imported.');

        return self::SUCCESS;
    }
}
