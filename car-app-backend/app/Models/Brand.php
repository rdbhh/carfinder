<?php

namespace App\Models;

use App\Support\MediaUrl;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Brand extends Model
{
    /** @use HasFactory<\Database\Factories\BrandFactory> */
    use HasFactory;

    protected $fillable = ['name', 'logo'];

    public function models(): HasMany
    {
        return $this->hasMany(CarModel::class);
    }

    /** Uploaded logos ("/storage/...") are returned as full URLs. */
    protected function logo(): Attribute
    {
        return Attribute::make(
            get: fn (?string $value) => MediaUrl::resolve($value),
        );
    }
}
