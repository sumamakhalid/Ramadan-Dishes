<?php

namespace Tests\Feature;

use App\Filament\Pages\ManageAppSettings;
use App\Filament\Widgets\AppUse;
use App\Models\AppEvent;
use App\Models\AppSetting;
use App\Models\User;
use Filament\Facades\Filament;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Livewire\Livewire;
use Tests\TestCase;

class AppSettingsAndEventsTest extends TestCase
{
    use RefreshDatabase;

    public function test_ramadan_tabs_are_off_until_the_admin_turns_them_on(): void
    {
        $this->getJson('/api/v1/settings')->assertOk()->assertExactJsonStructure(['success', 'message', 'data' => ['ramadan_tabs']])
            ->assertJsonPath('data.ramadan_tabs', false);

        Filament::setCurrentPanel('admin');
        $this->actingAs(User::factory()->admin()->create());
        Livewire::test(ManageAppSettings::class)
            ->assertSchemaStateSet([AppSetting::RAMADAN_TABS => false])
            ->fillForm([AppSetting::RAMADAN_TABS => true])
            ->call('save')
            ->assertHasNoFormErrors();

        $this->getJson('/api/v1/settings')->assertJsonPath('data.ramadan_tabs', true);

        Livewire::test(ManageAppSettings::class)->fillForm([AppSetting::RAMADAN_TABS => false])->call('save');
        $this->getJson('/api/v1/settings')->assertJsonPath('data.ramadan_tabs', false);
    }

    public function test_only_admins_can_open_the_settings_page(): void
    {
        $this->get('/admin/app-settings')->assertRedirect('/admin/login');
        $this->actingAs(User::factory()->create())->get('/admin/app-settings')->assertForbidden();
        $this->actingAs(User::factory()->admin()->create())->get('/admin/app-settings')->assertOk();
    }

    public function test_events_are_only_counted_per_day(): void
    {
        // 1 am on 9 February in Pakistan is still 8 February in UTC.
        $this->travelTo('2027-02-08 20:00:00');
        foreach (['app_open', 'app_open', 'suggestion', 'share', 'search'] as $name) {
            $this->postJson('/api/v1/events', ['name' => $name])->assertCreated();
        }
        $this->travelTo('2027-02-09 20:00:00');
        $this->postJson('/api/v1/events', ['name' => 'app_open'])->assertCreated();

        $this->assertSame(['2027-02-09' => 2, '2027-02-10' => 1], DB::table('app_events')->where('name', 'app_open')->orderBy('day')->pluck('total', 'day')->all());
        $this->assertSame(['id', 'name', 'day', 'total'], Schema::getColumnListing('app_events'));

        Livewire::test(AppUse::class)->assertSee(AppEvent::NAMES['app_open'])->assertSee('3');
    }

    public function test_unknown_events_are_refused_and_too_many_are_limited(): void
    {
        $this->postJson('/api/v1/events', ['name' => 'phone_number'])->assertUnprocessable();
        foreach (range(1, 59) as $n) {
            $this->postJson('/api/v1/events', ['name' => 'search'])->assertCreated();
        }
        $this->postJson('/api/v1/events', ['name' => 'search'])->assertTooManyRequests();
    }

    public function test_guests_can_use_recipes_search_and_settings_within_a_limit(): void
    {
        foreach (['/dishes', '/dishes/search?q=nihari', '/settings', '/ingredients', '/categories'] as $path) {
            $this->getJson("/api/v1{$path}")->assertOk()->assertHeader('X-RateLimit-Limit', 120);
        }
        $this->postJson('/api/v1/dishes/match', ['ingredient_ids' => [1]])->assertOk()->assertHeader('X-RateLimit-Limit', 120);
    }
}
