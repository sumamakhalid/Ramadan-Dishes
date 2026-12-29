<?php

namespace App\Filament\Support;

use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Tables\Columns\TextColumn;

/**
 * Urdu fields: right-to-left with the Nastaliq font (see resources/views/filament/urdu-styles).
 */
class Urdu
{
    public static function input(string $name): TextInput
    {
        return TextInput::make($name)->extraInputAttributes(['dir' => 'rtl', 'lang' => 'ur', 'class' => 'urdu']);
    }

    public static function textarea(string $name): Textarea
    {
        return Textarea::make($name)->extraInputAttributes(['dir' => 'rtl', 'lang' => 'ur', 'class' => 'urdu']);
    }

    public static function column(string $name): TextColumn
    {
        return TextColumn::make($name)->extraAttributes(['dir' => 'rtl', 'lang' => 'ur', 'class' => 'urdu-cell']);
    }
}
