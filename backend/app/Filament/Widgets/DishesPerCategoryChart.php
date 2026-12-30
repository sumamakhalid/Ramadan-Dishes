<?php

namespace App\Filament\Widgets;

use App\Models\Category;
use Filament\Widgets\ChartWidget;

class DishesPerCategoryChart extends ChartWidget
{
    protected static ?int $sort = 2;

    protected ?string $heading = 'Dishes per category';

    protected ?string $maxHeight = '280px';

    protected int|string|array $columnSpan = 'full';

    protected function getType(): string
    {
        return 'bar';
    }

    protected function getData(): array
    {
        $categories = Category::query()
            ->withCount([
                'dishes as published_count' => fn ($q) => $q->where('is_published', true),
                'dishes as draft_count' => fn ($q) => $q->where('is_published', false),
            ])
            ->orderBy('sort_order')
            ->get();

        return [
            'datasets' => [
                [
                    'label' => 'Published',
                    'data' => $categories->pluck('published_count')->all(),
                    'backgroundColor' => '#DCAF5B',
                    'borderRadius' => 6,
                ],
                [
                    'label' => 'Draft',
                    'data' => $categories->pluck('draft_count')->all(),
                    'backgroundColor' => '#24407F',
                    'borderRadius' => 6,
                ],
            ],
            'labels' => $categories->pluck('name_en')->all(),
        ];
    }

    protected function getOptions(): array
    {
        return [
            'scales' => [
                'x' => ['stacked' => true],
                'y' => ['stacked' => true, 'beginAtZero' => true, 'ticks' => ['precision' => 0]],
            ],
        ];
    }
}
