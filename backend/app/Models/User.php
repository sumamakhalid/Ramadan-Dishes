<?php

namespace App\Models;

use App\Models\Concerns\HasNumericRouteKey;
use Database\Factories\UserFactory;
use Filament\Models\Contracts\FilamentUser;
use Filament\Panel;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\HasApiTokens;

#[Fillable(['name', 'email', 'password', 'google_id', 'avatar'])]
#[Hidden(['password', 'remember_token', 'google_id'])]
class User extends Authenticatable implements FilamentUser
{
    /** @use HasFactory<UserFactory> */
    use HasApiTokens, HasFactory, HasNumericRouteKey, Notifiable;

    protected $attributes = [
        'is_admin' => false,
    ];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'is_admin' => 'boolean',
            'answers' => 'array',
        ];
    }

    /** Only admins may use the Filament panel at /admin. */
    public function canAccessPanel(Panel $panel): bool
    {
        return $this->is_admin;
    }

    public function isGoogleUser(): bool
    {
        return $this->google_id !== null;
    }

    public function favoriteDishes(): BelongsToMany
    {
        return $this->belongsToMany(Dish::class, 'favorites')->withTimestamps();
    }

    /** Recipes saved from Ask the Chef. */
    public function ownDishes(): HasMany
    {
        return $this->hasMany(Dish::class);
    }

    public function ownIngredients(): HasMany
    {
        return $this->hasMany(Ingredient::class);
    }

    public function recentlyShown(): HasMany
    {
        return $this->hasMany(RecentlyShown::class);
    }

    /**
     * Avatars are either an absolute URL (e.g. from Google) or a path on the public disk.
     */
    public function avatarUrl(): ?string
    {
        if (! $this->avatar) {
            return null;
        }

        return str_starts_with($this->avatar, 'http')
            ? $this->avatar
            : Storage::disk('public')->url($this->avatar);
    }
}
