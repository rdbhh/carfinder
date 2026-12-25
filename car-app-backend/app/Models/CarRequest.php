<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/** A question or test drive request about a car. */
class CarRequest extends Model
{
    public const CONTACT = 'contact';
    public const TEST_DRIVE = 'test_drive';

    protected $fillable = ['type', 'name', 'email', 'phone', 'preferred_date', 'message'];

    protected $casts = [
        'car_model_id' => 'integer',
        'seller_id' => 'integer',
        'preferred_date' => 'date:Y-m-d',
    ];

    public function seller(): BelongsTo
    {
        return $this->belongsTo(User::class, 'seller_id')->select('id', 'name');
    }

    /** Admins see every request, a seller only the ones about their own cars. */
    public function scopeVisibleTo(Builder $query, User $user): Builder
    {
        return $user->isAdmin() ? $query : $query->where('seller_id', $user->id);
    }
}
