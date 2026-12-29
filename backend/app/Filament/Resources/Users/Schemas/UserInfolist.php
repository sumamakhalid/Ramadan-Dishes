<?php

namespace App\Filament\Resources\Users\Schemas;

use App\Filament\Resources\Users\UserResource;
use App\Models\User;
use Filament\Infolists\Components\IconEntry;
use Filament\Infolists\Components\ImageEntry;
use Filament\Infolists\Components\TextEntry;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Schema;

class UserInfolist
{
    public static function configure(Schema $schema): Schema
    {
        return $schema->components([
            Section::make()->columnSpanFull()->columns(2)->schema([
                ImageEntry::make('avatar_url')
                    ->label('Avatar')
                    ->getStateUsing(fn (User $record) => $record->avatarUrl())
                    ->circular()
                    ->columnSpanFull(),
                TextEntry::make('name'),
                TextEntry::make('email'),
                TextEntry::make('login_type')->getStateUsing(fn (User $record) => UserResource::loginType($record))->badge(),
                TextEntry::make('favorite_dishes_count')->label('Favorites')
                    ->getStateUsing(fn (User $record) => $record->favoriteDishes()->count()),
                IconEntry::make('is_admin')->label('Admin')->boolean(),
                TextEntry::make('created_at')->label('Joined')->dateTime(),
                TextEntry::make('email_verified_at')->label('Email verified')->dateTime()->placeholder('Not verified'),
            ]),
        ]);
    }
}
