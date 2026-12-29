<?php

use App\Http\Controllers\AccountDeletionController;
use App\Http\Controllers\MediaController;
use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return view('welcome');
});

// Public pages Google Play links to: privacy policy and account deletion.
Route::get('privacy', [AccountDeletionController::class, 'privacy'])->name('privacy');
Route::view('credits', 'public.credits')->name('credits');
Route::get('account/delete', [AccountDeletionController::class, 'show'])->name('account.delete');
Route::post('account/delete', [AccountDeletionController::class, 'destroy'])->middleware('throttle:login')->name('account.destroy');

// Pictures kept in the database; no session or cookies, so phones can cache them.
Route::get('media/{path}', MediaController::class)->where('path', '.*')->withoutMiddleware('web')->name('media');
