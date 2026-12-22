<?php

namespace App\Models;

use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable;

    protected $fillable = [
        'name',
        'email',
        'phone',
        'npwz',
        'npwz_registered_at',
        'address',
        'monthly_donation_amount',
        'avatar',
        'user_type',
        'is_active',
        'last_login_at',
        'password',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'npwz_registered_at' => 'datetime',
            'last_login_at' => 'datetime',
            'is_active' => 'boolean',
            'monthly_donation_amount' => 'integer',
            'password' => 'hashed',
        ];
    }

    public static function generateNpwz(?int $userId = null): string
    {
        $year = now()->format('Y');
        $prefix = "NPWZ-3517-{$year}-";

        if ($userId !== null) {
            $candidate = $prefix.str_pad((string) $userId, 6, '0', STR_PAD_LEFT);
            if (! self::query()->where('npwz', $candidate)->exists()) {
                return $candidate;
            }
        }

        do {
            $candidate = $prefix.str_pad((string) random_int(100000, 999999), 6, '0', STR_PAD_LEFT);
        } while (self::query()->where('npwz', $candidate)->exists());

        return $candidate;
    }

    public function roles(): BelongsToMany
    {
        return $this->belongsToMany(Role::class, 'role_user');
    }

    public function activityLogs(): HasMany
    {
        return $this->hasMany(ActivityLog::class);
    }

    public function donations(): HasMany
    {
        return $this->hasMany(Donation::class);
    }

    public function pushSubscriptions(): HasMany
    {
        return $this->hasMany(PushSubscription::class);
    }

    public function avatarUrl(): ?string
    {
        if (! $this->avatar) {
            return null;
        }

        if (str_starts_with($this->avatar, 'http://') || str_starts_with($this->avatar, 'https://') || str_starts_with($this->avatar, '/storage/')) {
            return $this->avatar;
        }

        return asset('storage/'.ltrim($this->avatar, '/'));
    }

    public function isAdmin(): bool
    {
        return $this->user_type === 'admin';
    }

    public function isSuperAdmin(): bool
    {
        return $this->hasRole('super-admin');
    }

    public function hasRole(string $slug): bool
    {
        return $this->roles->contains('slug', $slug);
    }

    public function hasAnyRole(array $slugs): bool
    {
        return $this->roles->whereIn('slug', $slugs)->isNotEmpty();
    }

    public function permissionSlugs(): array
    {
        $this->loadMissing('roles.permissions');

        if ($this->isSuperAdmin()) {
            return Permission::query()->pluck('slug')->all();
        }

        return $this->roles
            ->flatMap(fn (Role $role) => $role->permissions->pluck('slug'))
            ->unique()
            ->values()
            ->all();
    }

    public function hasPermission(string $permissionSlug): bool
    {
        $this->loadMissing('roles.permissions');

        if ($this->isSuperAdmin()) {
            return true;
        }

        return $this->roles->contains(
            fn (Role $role) => $role->permissions->contains('slug', $permissionSlug)
        );
    }
}
