<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AdminBrandingTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_login_shows_the_app_name(): void
    {
        $this->get('/admin/login')
            ->assertOk()
            ->assertSee('Ramadan Dishes Admin')
            ->assertSee('favicon.png', false);

        $this->assertFileExists(public_path('favicon.png'));
    }
}
