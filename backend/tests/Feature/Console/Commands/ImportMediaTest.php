<?php

namespace Tests\Feature\Console\Commands;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class ImportMediaTest extends TestCase
{
    use RefreshDatabase;

    private string $folder;

    protected function setUp(): void
    {
        parent::setUp();

        config(['filesystems.disks.public' => ['driver' => 'database', 'url' => 'http://localhost/media']]);
        Storage::forgetDisk('public');

        $this->folder = sys_get_temp_dir().'/media-'.uniqid();
        File::ensureDirectoryExists("{$this->folder}/dishes/thumbs");
        File::put("{$this->folder}/dishes/pakoray.jpg", 'large');
        File::put("{$this->folder}/dishes/thumbs/pakoray.jpg", 'small');
    }

    protected function tearDown(): void
    {
        File::deleteDirectory($this->folder);

        parent::tearDown();
    }

    public function test_fills_an_empty_disk_with_the_shipped_pictures(): void
    {
        $this->artisan('app:import-media', ['path' => $this->folder])->assertSuccessful();

        $this->assertDatabaseCount('stored_files', 2);
        $this->assertSame(
            'small',
            Storage::disk('public')->get('dishes/thumbs/pakoray.jpg'),
        );
    }

    public function test_changes_nothing_when_the_disk_already_has_files(): void
    {
        Storage::disk('public')->put('dishes/aloo-gosht.jpg', 'replaced by the admin');

        $this->artisan('app:import-media', ['path' => $this->folder])->assertSuccessful();

        $this->assertDatabaseCount('stored_files', 1);
        $this->assertSame('replaced by the admin', Storage::disk('public')->get('dishes/aloo-gosht.jpg'));
    }

    public function test_fails_when_the_folder_does_not_exist(): void
    {
        $this->artisan('app:import-media', ['path' => '/no/such/folder'])->assertFailed();

        $this->assertDatabaseCount('stored_files', 0);
    }

    public function test_starts_without_any_shipped_pictures(): void
    {
        $this->artisan('app:import-media', ['path' => base_path('docker/media')])->assertSuccessful();

        $this->assertDatabaseCount('stored_files', 0);
    }
}
