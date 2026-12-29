<?php

namespace App\Filament\Support;

use Closure;
use Filament\Actions\DeleteAction;
use Filament\Actions\DeleteBulkAction;
use Filament\Notifications\Notification;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Model;

/**
 * Stops delete actions for records that are still in use and explains why.
 */
class DeleteGuard
{
    /**
     * @param  Closure(Model): bool  $inUse
     */
    public static function protect(DeleteAction $action, Closure $inUse, string $reason): DeleteAction
    {
        return $action->before(function (DeleteAction $action, Model $record) use ($inUse, $reason) {
            if ($inUse($record)) {
                self::notify($reason, [self::label($record)]);
                $action->cancel();
            }
        });
    }

    /**
     * Cancels the whole bulk delete if any selected record is in use, naming the blockers.
     *
     * @param  Closure(Model): bool  $inUse
     */
    public static function protectBulk(DeleteBulkAction $action, Closure $inUse, string $reason): DeleteBulkAction
    {
        return $action->before(function (DeleteBulkAction $action, Collection $records) use ($inUse, $reason) {
            $blocked = $records->filter($inUse);

            if ($blocked->isNotEmpty()) {
                self::notify($reason, $blocked->map(fn (Model $r) => self::label($r))->all());
                $action->cancel();
            }
        });
    }

    private static function notify(string $reason, array $names): void
    {
        Notification::make()
            ->danger()
            ->title('Cannot delete')
            ->body($reason.' '.implode(', ', $names))
            ->persistent()
            ->send();
    }

    private static function label(Model $record): string
    {
        return (string) ($record->getAttribute('name_en') ?? $record->getKey());
    }
}
