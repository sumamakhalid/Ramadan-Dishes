<?php

namespace App\Filament\Resources\Users\Pages;

use App\Filament\Resources\Users\UserResource;
use Filament\Actions\ViewAction;
use Filament\Resources\Pages\EditRecord;
use Illuminate\Database\Eloquent\Model;

class EditUser extends EditRecord
{
    protected static string $resource = UserResource::class;

    protected function getHeaderActions(): array
    {
        return [
            ViewAction::make(),
        ];
    }

    /**
     * Only name and is_admin are editable. is_admin is not mass-assignable,
     * and an admin can never revoke their own access (even via a crafted request).
     */
    protected function handleRecordUpdate(Model $record, array $data): Model
    {
        $record->name = $data['name'];

        if (array_key_exists('is_admin', $data) && ! $record->is(auth()->user())) {
            $record->is_admin = (bool) $data['is_admin'];
        }

        $record->save();

        return $record;
    }
}
