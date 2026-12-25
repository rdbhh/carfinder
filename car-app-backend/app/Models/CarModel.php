<?php

namespace App\Models;

use App\Support\MediaUrl;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CarModel extends Model
{
    /** @use HasFactory<\Database\Factories\CarModelFactory> */
    use HasFactory;

    protected $fillable = [
        'brand_id',
        'name',
        'year',
        'fuel',
        'body_type',
        'horsepower',
        'seats',
        'transmission',
        'description',
        'price_min',
        'price_max',
        'image',
    ];

    protected $casts = [
        'user_id' => 'integer',
        'year' => 'integer',
        'horsepower' => 'integer',
        'seats' => 'integer',
        'price_min' => 'integer',
        'price_max' => 'integer',
    ];

    public function brand(): BelongsTo
    {
        return $this->belongsTo(Brand::class);
    }

    /** The seller who posted it (null for catalogue cars). Only public fields: never the email. */
    public function seller(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id')->select('id', 'name');
    }

    public function canBeManagedBy(User $user): bool
    {
        return $user->isAdmin() || $this->user_id === $user->id;
    }

    /** Uploaded images ("/storage/...") are returned as full URLs. */
    protected function image(): Attribute
    {
        return Attribute::make(
            get: fn (?string $value) => MediaUrl::resolve($value),
        );
    }

    /**
     * Apply the optional filters used by GET /api/models.
     *
     * @param  array{ids?:string, q?:string, brand_id?:int|string, fuel?:string, body_type?:string}  $filters
     */
    public function scopeFilter(Builder $query, array $filters): Builder
    {
        return $query
            ->when($filters['ids'] ?? null, fn (Builder $q, string $ids) => $q->whereIn('id', array_map('intval', explode(',', $ids))))
            ->when($filters['q'] ?? null, function (Builder $q, string $term) {
                $q->where(function (Builder $w) use ($term) {
                    $w->where('name', 'like', "%{$term}%")
                        ->orWhereHas('brand', fn (Builder $b) => $b->where('name', 'like', "%{$term}%"));
                });
            })
            ->when($filters['brand_id'] ?? null, fn (Builder $q, $id) => $q->where('brand_id', $id))
            ->when($filters['fuel'] ?? null, fn (Builder $q, string $fuel) => $q->where('fuel', $fuel))
            ->when($filters['body_type'] ?? null, fn (Builder $q, string $type) => $q->where('body_type', $type));
    }

    /** Apply the sort option used by GET /api/models. */
    public function scopeSortBy(Builder $query, ?string $sort): Builder
    {
        return match ($sort) {
            // cars without a price always go last
            'price_asc' => $query->orderByRaw('price_min IS NULL')->orderBy('price_min'),
            'price_desc' => $query->orderByRaw('price_min IS NULL')->orderByDesc('price_min'),
            'year_desc' => $query->orderByDesc('year')->orderBy('name'),
            'name' => $query->orderBy('name'),
            'newest' => $query->orderByDesc('created_at')->orderByDesc('id'),
            default => $query->orderBy('brand_id')->orderBy('id'),
        };
    }
}
