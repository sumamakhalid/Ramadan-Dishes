<?php

namespace App\Filament\Widgets;

use App\Models\Dish;
use App\Models\User;
use Filament\Support\Icons\Heroicon;
use Filament\Widgets\StatsOverviewWidget;
use Filament\Widgets\StatsOverviewWidget\Stat;
use Illuminate\Support\Facades\DB;

class StatsOverview extends StatsOverviewWidget
{
    protected static ?int $sort = 1;

    protected function getStats(): array
    {
        $dishes = Dish::query()->shared()
            ->selectRaw('COUNT(*) as total, SUM(CASE WHEN is_published THEN 1 ELSE 0 END) as published')
            ->first();
        $published = (int) $dishes->published;
        $drafts = (int) $dishes->total - $published;

        return [
            Stat::make('Dishes', (int) $dishes->total)
                ->description("{$published} published · {$drafts} draft")
                ->descriptionIcon(Heroicon::OutlinedFire)
                ->color('primary'),
            Stat::make('Users', User::count())
                ->descriptionIcon(Heroicon::OutlinedUsers),
            Stat::make('Favorites', DB::table('favorites')->count())
                ->description('Saved dishes across all users')
                ->descriptionIcon(Heroicon::OutlinedHeart),
            Stat::make('New users this week', User::where('created_at', '>=', now()->startOfWeek())->count())
                ->description('Since '.now()->startOfWeek()->format('D j M'))
                ->color('success'),
        ];
    }
}
