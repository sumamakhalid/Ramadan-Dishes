<?php

namespace Tests\Feature\Services;

use Illuminate\Contracts\Filesystem\Filesystem;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
use League\Flysystem\UnableToCopyFile;
use League\Flysystem\UnableToMoveFile;
use League\Flysystem\UnableToReadFile;
use League\Flysystem\UnableToRetrieveMetadata;
use Tests\TestCase;

class DatabaseFilesystemAdapterTest extends TestCase
{
    use RefreshDatabase;

    /** Bytes that are neither valid UTF-8 nor safe in a text column. */
    private const BINARY = "\xFF\xD8\x00\x01'\\\xFE";

    private function disk(): Filesystem
    {
        return Storage::build(['driver' => 'database', 'url' => 'https://example.test/media']);
    }

    public function test_binary_contents_are_returned_unchanged(): void
    {
        $this->disk()->put('dishes/a.jpg', self::BINARY);

        $this->assertSame(self::BINARY, $this->disk()->get('dishes/a.jpg'));
        $this->assertSame(self::BINARY, stream_get_contents($this->disk()->readStream('dishes/a.jpg')));
        $this->assertSame(7, $this->disk()->size('dishes/a.jpg'));
    }

    public function test_metadata_describes_the_stored_file(): void
    {
        $this->travelTo('2026-01-01 00:00:00');
        $stream = fopen('php://temp', 'r+b');
        fwrite($stream, base64_decode('R0lGODlhAQABAAAAACwAAAAAAQABAAACAkQBADs='));
        rewind($stream);

        $this->disk()->writeStream('dishes/a.gif', $stream);

        $this->assertSame('image/gif', $this->disk()->mimeType('dishes/a.gif'));
        $this->assertSame(1767225600, $this->disk()->lastModified('dishes/a.gif'));
        $this->assertSame('public', $this->disk()->getVisibility('dishes/a.gif'));
    }

    public function test_writing_the_same_path_replaces_the_file(): void
    {
        $this->disk()->put('dishes/a.jpg', 'old');
        $this->disk()->put('dishes/a.jpg', 'newer');

        $this->assertSame('newer', $this->disk()->get('dishes/a.jpg'));
        $this->assertDatabaseCount('stored_files', 1);
    }

    public function test_deleting_removes_only_that_file(): void
    {
        $this->disk()->put('dishes/a.jpg', 'a');
        $this->disk()->put('dishes/b.jpg', 'b');

        $this->disk()->delete(['dishes/a.jpg', 'dishes/not-there.jpg']);

        $this->assertFalse($this->disk()->exists('dishes/a.jpg'));
        $this->assertTrue($this->disk()->exists('dishes/b.jpg'));
    }

    public function test_copy_and_move_keep_the_contents(): void
    {
        $this->disk()->put('dishes/a.jpg', self::BINARY);
        $this->disk()->put('dishes/c.jpg', 'replaced by the move');

        $this->disk()->copy('dishes/a.jpg', 'dishes/b.jpg');
        $this->disk()->move('dishes/a.jpg', 'dishes/c.jpg');

        $this->assertSame(['dishes/b.jpg', 'dishes/c.jpg'], $this->disk()->files('dishes'));
        $this->assertSame(self::BINARY, $this->disk()->get('dishes/b.jpg'));
        $this->assertSame(self::BINARY, $this->disk()->get('dishes/c.jpg'));
    }

    public function test_folders_are_listed_and_deleted_by_exact_name(): void
    {
        $this->disk()->put('a_b/1.jpg', '1');
        $this->disk()->put('a_b/thumbs/2.jpg', '2');
        $this->disk()->put('axb/3.jpg', '3');

        $this->assertSame(['a_b/1.jpg'], $this->disk()->files('a_b'));
        $this->assertSame(['a_b/1.jpg', 'a_b/thumbs/2.jpg'], $this->disk()->allFiles('a_b'));
        $this->assertSame(['a_b', 'axb'], $this->disk()->directories());
        $this->assertSame(['a_b/thumbs'], $this->disk()->directories('a_b'));

        $this->disk()->deleteDirectory('a_b');

        $this->assertSame(['axb/3.jpg'], $this->disk()->allFiles());
        $this->assertFalse($this->disk()->directoryExists('a_b'));
    }

    public function test_url_points_at_the_media_address(): void
    {
        $this->assertSame('https://example.test/media/dishes/my%20dish.jpg', $this->disk()->url('dishes/my dish.jpg'));
    }

    public function test_missing_files_are_reported(): void
    {
        $actions = [
            UnableToReadFile::class => fn () => $this->disk()->get('nope.jpg'),
            UnableToRetrieveMetadata::class => fn () => $this->disk()->size('nope.jpg'),
            UnableToCopyFile::class => fn () => $this->disk()->copy('nope.jpg', 'b.jpg'),
            UnableToMoveFile::class => fn () => $this->disk()->move('nope.jpg', 'b.jpg'),
        ];

        foreach ($actions as $exception => $action) {
            $this->assertThrows($action, $exception);
        }
    }
}
