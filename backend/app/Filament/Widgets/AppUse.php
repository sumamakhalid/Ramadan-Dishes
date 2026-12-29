<?php

namespace App\Filament\Widgets;

use App\Models\AppEvent;
use Filament\Widgets\StatsOverviewWidget;
use Filament\Widgets\StatsOverviewWidget\Stat;

class AppUse extends StatsOverviewWidget
{
    protected static ?int $sort = 2;

    protected ?string $heading = 'App use, last 7 days';

    protected function getStats(): array
    {
        $totals = AppEvent::query()
            ->where('day', '>', now(AppEvent::TIMEZONE)->subDays(7)->toDateString())
            ->groupBy('name')
            ->selectRaw('name, SUM(total) as total')
            ->pluck('total', 'name');

        return collect(AppEvent::NAMES)
            ->map(fn (string $label, string $name) => Stat::make($label, (int) ($totals[$name] ?? 0)))
            ->values()
            ->all();
    }
}
