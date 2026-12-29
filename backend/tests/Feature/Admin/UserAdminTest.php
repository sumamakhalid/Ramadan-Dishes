<?php

namespace Tests\Feature\Admin;

use App\Filament\Resources\Users\Pages\EditUser;
use App\Models\User;
use Livewire\Livewire;

class UserAdminTest extends AdminTestCase
{
    public function test_admin_can_rename_and_promote_another_user(): void
    {
        $user = User::factory()->create(['name' => 'Ali']);

        Livewire::test(EditUser::class, ['record' => $user->getRouteKey()])
            ->assertFormFieldIsDisabled('email')
            ->fillForm(['name' => 'Ali Raza', 'is_admin' => true])
            ->call('save')
            ->assertHasNoFormErrors();

        $user->refresh();
        $this->assertSame('Ali Raza', $user->name);
        $this->assertTrue($user->is_admin);
    }

    public function test_admin_cannot_remove_own_admin_access(): void
    {
        Livewire::test(EditUser::class, ['record' => $this->admin->getRouteKey()])
            ->assertFormFieldIsDisabled('is_admin')
            ->fillForm(['name' => 'Still Admin', 'is_admin' => false])
            ->call('save');

        $this->admin->refresh();
        $this->assertTrue($this->admin->is_admin);
        $this->assertSame('Still Admin', $this->admin->name);
    }

    public function test_users_cannot_be_created_from_the_panel(): void
    {
        $this->get('/admin/users/create')->assertNotFound();
    }
}
