<?php

namespace Tests\Feature;

use App\Models\Dish;
use App\Services\DishImageService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class MediaControllerTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        config(['filesystems.disks.public' => ['driver' => 'database', 'url' => 'http://localhost/media']]);
        Storage::forgetDisk('public');
    }

    public function test_dish_picture_addresses_from_the_api_return_the_pictures(): void
    {
        $path = app(DishImageService::class)->store(UploadedFile::fake()->image('photo.jpg', 1500, 1200), 'karahi');
        $dish = Dish::factory()->create(['image' => $path]);

        $data = $this->getJson("/api/v1/dishes/{$dish->slug}")->assertOk()->json('data');

        $this->assertSame('http://localhost/media/dishes/karahi.jpg', $dish->largeUrl());
        $this->assertContains($dish->largeUrl(), $data);
        foreach ([[1200, 800, $dish->largeUrl()], [400, 300, $dish->thumbnailUrl()]] as [$width, $height, $url]) {
            $response = $this->get($url)->assertOk()->assertHeader('Content-Type', 'image/jpeg');
            $this->assertSame([$width, $height], array_slice(getimagesizefromstring($response->getContent()), 0, 2));
        }
    }

    public function test_pictures_are_cacheable_and_set_no_cookies(): void
    {
        Storage::disk('public')->put('dishes/a.jpg', UploadedFile::fake()->image('a.jpg')->getContent());

        $response = $this->get('/media/dishes/a.jpg')
            ->assertOk()
            ->assertHeader('Cache-Control', 'max-age=86400, public');

        $this->assertSame([], $response->headers->getCookies());
        $this->get('/media/dishes/a.jpg', ['If-None-Match' => $response->headers->get('ETag')])
            ->assertStatus(304)
            ->assertContent('');
    }

    public function test_returns_404_when_the_picture_does_not_exist(): void
    {
        $this->get('/media/dishes/nope.jpg')->assertNotFound();
    }

    public function test_returns_404_for_a_stored_file_that_is_not_a_picture(): void
    {
        Storage::disk('public')->put('uploads/page.jpg', '<html><script>alert(1)</script></html>');

        $this->get('/media/uploads/page.jpg')->assertNotFound();
    }
}
