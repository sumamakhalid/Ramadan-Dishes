<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\DB;

/** How often something happened on one day. Never store who did it. */
class AppEvent extends Model
{
    public const NAMES = ['app_open' => 'App opened', 'suggestion' => 'Dish suggested', 'share' => 'Shared', 'search' => 'Searched'];

    /** Days follow the clock in Pakistan. */
    public const TIMEZONE = 'Asia/Karachi';

    public $timestamps = false;

    public static function record(string $name): void
    {
        // One statement, so events that arrive together are all counted.
        DB::table('app_events')->upsert(
            [['name' => $name, 'day' => now(self::TIMEZONE)->toDateString(), 'total' => 1]],
            ['name', 'day'],
            ['total' => DB::raw('app_events.total + 1')],
        );
    }
}
