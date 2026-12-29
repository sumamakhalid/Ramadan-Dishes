<?php

namespace Tests\Feature\Admin;

use App\Models\User;
use Filament\Facades\Filament;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Concerns\BuildsDishes;
use Tests\TestCase;

abstract class AdminTestCase extends TestCase
{
    use BuildsDishes, RefreshDatabase;

    protected User $admin;

    protected function setUp(): void
    {
        parent::setUp();

        Filament::setCurrentPanel('admin');
        $this->admin = User::factory()->admin()->create(['name' => 'Admin']);
        $this->actingAs($this->admin);
    }
}
