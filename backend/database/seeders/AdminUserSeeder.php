<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class AdminUserSeeder extends Seeder
{
    public function run(): void
    {
        $config = config('ramadandishes.admin');

        if (empty($config['password'])) {
            $this->command?->warn('ADMIN_PASSWORD is not set in .env — skipping admin user.');

            return;
        }

        $admin = User::firstOrNew(['email' => $config['email']]);
        $admin->fill(['name' => $config['name'], 'password' => $config['password']]);
        // is_admin is deliberately not mass-assignable.
        $admin->is_admin = true;
        $admin->email_verified_at ??= now();
        $admin->save();
    }
}
