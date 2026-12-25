<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasApiTokens, HasFactory, Notifiable;

    public const VISITOR = 'visitor';
    public const SELLER = 'seller';
    public const ADMIN = 'admin';

    protected $attributes = ['role' => self::VISITOR];

    /** Cars this seller posted. */
    public function cars(): HasMany
    {
        return $this->hasMany(CarModel::class);
    }

    public function favorites(): BelongsToMany
    {
        return $this->belongsToMany(CarModel::class, 'favorites');
    }

    public function isAdmin(): bool
    {
        return $this->role === self::ADMIN;
    }

    /**
     * The attributes that are mass assignable. "role" is left out so a request can never set it by accident.
     *
     * @var list<string>
     */
    protected $fillable = [
        'name',
        'email',
        'password',
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var list<string>
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
        ];
    }
}
