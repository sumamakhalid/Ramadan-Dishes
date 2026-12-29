<?php

use App\Http\Controllers\Api\V1\AiDishController;
use App\Http\Controllers\Api\V1\AppEventController;
use App\Http\Controllers\Api\V1\AssistantController;
use App\Http\Controllers\Api\V1\Auth\AuthController;
use App\Http\Controllers\Api\V1\Auth\GoogleAuthController;
use App\Http\Controllers\Api\V1\Auth\PasswordResetController;
use App\Http\Controllers\Api\V1\CategoryController;
use App\Http\Controllers\Api\V1\DishController;
use App\Http\Controllers\Api\V1\DishMatchController;
use App\Http\Controllers\Api\V1\FavoriteController;
use App\Http\Controllers\Api\V1\IngredientController;
use App\Http\Controllers\Api\V1\MyDishController;
use App\Http\Controllers\Api\V1\ProfileController;
use App\Http\Controllers\Api\V1\SettingsController;
use App\Http\Middleware\OptionalSanctumAuth;
use Illuminate\Support\Facades\Route;

/*
 * All routes are prefixed with /api (bootstrap/app.php).
 * Rate limiters are defined in AppServiceProvider.
 */
Route::prefix('v1')->name('api.v1.')->group(function () {
    Route::prefix('auth')->name('auth.')->group(function () {
        Route::post('register', [AuthController::class, 'register'])->middleware('throttle:register')->name('register');
        Route::post('login', [AuthController::class, 'login'])->middleware('throttle:login')->name('login');
        Route::post('google', GoogleAuthController::class)->middleware('throttle:google')->name('google');
        Route::post('forgot-password', [PasswordResetController::class, 'forgot'])->middleware('throttle:forgot-password')->name('forgot-password');
        Route::post('reset-password', [PasswordResetController::class, 'reset'])->middleware('throttle:reset-password')->name('reset-password');

        Route::post('logout', [AuthController::class, 'logout'])->middleware('auth:sanctum')->name('logout');
    });

    // Public content. A Bearer token is optional: when present, is_favorite and
    // the no-repeat random logic use the user's data.
    Route::middleware([OptionalSanctumAuth::class, 'throttle:content'])->group(function () {
        Route::get('categories', [CategoryController::class, 'index'])->name('categories.index');
        Route::get('categories/{category:slug}/dishes', [CategoryController::class, 'dishes'])->name('categories.dishes');

        Route::get('settings', SettingsController::class)->name('settings');
        Route::get('dishes', [DishController::class, 'index'])->name('dishes.index');

        // Fixed paths before the {slug} wildcard.
        Route::get('dishes/random', [DishController::class, 'random'])->name('dishes.random');
        Route::get('dishes/popular', [DishController::class, 'popular'])->name('dishes.popular');
        Route::get('dishes/catalogue', [DishController::class, 'catalogue'])->name('dishes.catalogue');
        Route::get('dishes/search', [DishController::class, 'search'])->name('dishes.search');
        Route::post('dishes/match', DishMatchController::class)->name('dishes.match');
        Route::post('dishes/for-me', AiDishController::class)->middleware('throttle:ai-dishes')->name('dishes.for-me');
        Route::get('dishes/{slug}', [DishController::class, 'show'])->name('dishes.show');

        Route::get('ingredients', [IngredientController::class, 'index'])->name('ingredients.index');
    });

    Route::post('events', AppEventController::class)->middleware('throttle:events')->name('events.store');

    Route::middleware('auth:sanctum')->group(function () {
        Route::get('me', [ProfileController::class, 'show'])->name('me.show');
        Route::put('me', [ProfileController::class, 'update'])->name('me.update');
        Route::put('me/answers', [ProfileController::class, 'saveAnswers'])->name('me.answers');
        Route::delete('me', [ProfileController::class, 'destroy'])->name('me.destroy');

        Route::post('assistant', AssistantController::class)->middleware('throttle:assistant')->name('assistant');

        Route::get('my-dishes', [MyDishController::class, 'index'])->name('my-dishes.index');
        Route::post('my-dishes', [MyDishController::class, 'store'])->middleware('throttle:ai-dishes')->name('my-dishes.store');
        Route::delete('my-dishes/{dish}', [MyDishController::class, 'destroy'])->whereNumber('dish')->name('my-dishes.destroy');

        Route::get('favorites', [FavoriteController::class, 'index'])->name('favorites.index');
        Route::get('favorites/ids', [FavoriteController::class, 'ids'])->name('favorites.ids');
        Route::post('favorites/{dish}', [FavoriteController::class, 'store'])->whereNumber('dish')->name('favorites.store');
        Route::delete('favorites/{dish}', [FavoriteController::class, 'destroy'])->whereNumber('dish')->name('favorites.destroy');
    });
});
