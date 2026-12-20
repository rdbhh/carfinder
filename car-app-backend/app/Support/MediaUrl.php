<?php

namespace App\Support;

use Illuminate\Support\Facades\Storage;

/**
 * Helpers for image paths stored in the database.
 *
 *  - "/storage/cars/x.jpg"  -> file uploaded through the admin page
 *  - "/cars/x.jpg"          -> file inside the React app's public folder
 *  - "https://..."          -> external image
 *  - "bmw.png"              -> brand logo file name (resolved by the frontend)
 */
class MediaUrl
{
    public static function isUploaded(?string $value): bool
    {
        return is_string($value) && str_starts_with($value, '/storage/');
    }

    /** Turn "/storage/..." into a full URL; leave every other value untouched. */
    public static function resolve(?string $value): ?string
    {
        if (!$value) {
            return null;
        }

        return self::isUploaded($value) ? url($value) : $value;
    }

    /** Delete a previously uploaded file (no-op for any other kind of value). */
    public static function deleteUploaded(?string $value): void
    {
        if (self::isUploaded($value)) {
            Storage::disk('public')->delete(substr($value, strlen('/storage/')));
        }
    }
}
