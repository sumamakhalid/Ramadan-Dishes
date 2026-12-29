<?php

namespace App\Services;

use Illuminate\Database\ConnectionInterface;
use Illuminate\Database\Query\Builder;
use League\Flysystem\Config;
use League\Flysystem\DirectoryAttributes;
use League\Flysystem\FileAttributes;
use League\Flysystem\FilesystemAdapter;
use League\Flysystem\UnableToCopyFile;
use League\Flysystem\UnableToMoveFile;
use League\Flysystem\UnableToReadFile;
use League\Flysystem\UnableToRetrieveMetadata;
use League\MimeTypeDetection\FinfoMimeTypeDetector;

/**
 * Keeps a disk's files in the "stored_files" table, so uploads survive on
 * hosts that wipe their own disk on every restart.
 *
 * Every file is public and directories only exist as part of a file's path.
 */
class DatabaseFilesystemAdapter implements FilesystemAdapter
{
    public function __construct(
        private readonly ConnectionInterface $connection,
        private readonly string $url,
    ) {}

    /** Called by Laravel's Storage::url(). */
    public function getUrl(string $path): string
    {
        return rtrim($this->url, '/').'/'.implode('/', array_map(rawurlencode(...), explode('/', ltrim($path, '/'))));
    }

    public function fileExists(string $path): bool
    {
        return $this->file($path)->exists();
    }

    public function directoryExists(string $path): bool
    {
        return $this->pathsIn($path) !== [];
    }

    public function write(string $path, string $contents, Config $config): void
    {
        // PDO only sends binary data safely when it is bound as a stream.
        $stream = fopen('php://temp', 'r+b');
        fwrite($stream, $contents);
        rewind($stream);

        try {
            $this->connection->table('stored_files')->upsert([
                'path' => $path,
                'contents' => $stream,
                'mime_type' => (new FinfoMimeTypeDetector)->detectMimeType($path, $contents),
                'size' => strlen($contents),
                'last_modified' => now()->getTimestamp(),
            ], ['path']);
        } finally {
            if (is_resource($stream)) {
                fclose($stream);
            }
        }
    }

    public function writeStream(string $path, $contents, Config $config): void
    {
        $this->write($path, stream_get_contents($contents), $config);
    }

    public function read(string $path): string
    {
        $contents = $this->file($path)->value('contents')
            ?? throw UnableToReadFile::fromLocation($path, 'File not found.');

        // PostgreSQL returns binary columns as streams, SQLite as strings.
        return is_resource($contents) ? stream_get_contents($contents) : $contents;
    }

    public function readStream(string $path)
    {
        $stream = fopen('php://temp', 'r+b');
        fwrite($stream, $this->read($path));
        rewind($stream);

        return $stream;
    }

    public function delete(string $path): void
    {
        $this->file($path)->delete();
    }

    public function deleteDirectory(string $path): void
    {
        $this->connection->table('stored_files')->whereIn('path', $this->pathsIn($path))->delete();
    }

    public function createDirectory(string $path, Config $config): void
    {
        // Directories only exist as part of a file's path.
    }

    public function setVisibility(string $path, string $visibility): void
    {
        // Every file is public.
    }

    public function visibility(string $path): FileAttributes
    {
        return new FileAttributes($path, visibility: 'public');
    }

    public function mimeType(string $path): FileAttributes
    {
        return $this->attributes($path, FileAttributes::ATTRIBUTE_MIME_TYPE);
    }

    public function lastModified(string $path): FileAttributes
    {
        return $this->attributes($path, FileAttributes::ATTRIBUTE_LAST_MODIFIED);
    }

    public function fileSize(string $path): FileAttributes
    {
        return $this->attributes($path, FileAttributes::ATTRIBUTE_FILE_SIZE);
    }

    public function listContents(string $path, bool $deep): iterable
    {
        $prefix = $this->directoryPrefix($path);
        $directories = [];

        foreach ($this->pathsIn($path) as $filePath) {
            $segments = explode('/', substr($filePath, strlen($prefix)));
            array_pop($segments);

            $directory = rtrim($prefix, '/');
            foreach ($deep ? $segments : array_slice($segments, 0, 1) as $segment) {
                $directory = ltrim($directory.'/'.$segment, '/');
                $directories[$directory] ??= new DirectoryAttributes($directory);
            }

            if ($deep || $segments === []) {
                yield new FileAttributes($filePath);
            }
        }

        yield from array_values($directories);
    }

    public function move(string $source, string $destination, Config $config): void
    {
        $this->connection->transaction(function () use ($source, $destination) {
            if (! $this->fileExists($source)) {
                throw UnableToMoveFile::because('File not found.', $source, $destination);
            }

            if ($source !== $destination) {
                $this->delete($destination);
                $this->file($source)->update(['path' => $destination]);
            }
        });
    }

    public function copy(string $source, string $destination, Config $config): void
    {
        try {
            $this->write($destination, $this->read($source), $config);
        } catch (UnableToReadFile $e) {
            throw UnableToCopyFile::fromLocationTo($source, $destination, $e);
        }
    }

    private function file(string $path): Builder
    {
        return $this->connection->table('stored_files')->where('path', $path);
    }

    private function attributes(string $path, string $type): FileAttributes
    {
        $file = $this->file($path)->first(['mime_type', 'size', 'last_modified'])
            ?? throw UnableToRetrieveMetadata::create($path, $type, 'File not found.');

        return new FileAttributes(
            $path,
            fileSize: (int) $file->size,
            visibility: 'public',
            lastModified: (int) $file->last_modified,
            mimeType: $file->mime_type,
        );
    }

    /** @return list<string> Paths of every file below the directory, at any depth. */
    private function pathsIn(string $directory): array
    {
        $prefix = $this->directoryPrefix($directory);

        // "_" is a LIKE wildcard, so the exact prefix is checked again in PHP.
        return $this->connection->table('stored_files')
            ->where('path', 'like', $prefix.'%')
            ->orderBy('path')
            ->pluck('path')
            ->filter(fn (string $path) => str_starts_with($path, $prefix))
            ->values()
            ->all();
    }

    private function directoryPrefix(string $directory): string
    {
        $directory = trim($directory, '/');

        return $directory === '' ? '' : $directory.'/';
    }
}
