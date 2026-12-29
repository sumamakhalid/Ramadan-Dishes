<?php

namespace App\Filament\Resources\Users\Schemas;

use App\Models\User;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Toggle;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Schema;

class UserForm
{
    public static function configure(Schema $schema): Schema
    {
        return $schema->components([
            Section::make()->columnSpanFull()->schema([
                TextInput::make('name')->required()->maxLength(100),
                TextInput::make('email')->disabled()->dehydrated(false),
                Toggle::make('is_admin')
                    ->label('Admin (can sign in to this panel)')
                    // Prevent admins from locking themselves out.
                    ->disabled(fn (?User $record) => $record?->is(auth()->user()))
                    ->helperText(fn (?User $record) => $record?->is(auth()->user())
                        ? 'You cannot remove your own admin access.'
                        : null),
            ]),
        ]);
    }
}
