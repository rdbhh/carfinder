<?php

use App\Http\Controllers\BrandController;
use App\Http\Controllers\CarModelController;
use Illuminate\Support\Facades\Route;

// CORS is handled globally by Laravel using config/cors.php

// ---------- Public routes ----------
Route::get('/brands', [BrandController::class, 'index']);
Route::get('/brands/{id}', [BrandController::class, 'show']);
Route::get('/brands/{id}/models', [CarModelController::class, 'byBrand']);

Route::get('/models', [CarModelController::class, 'index']);
Route::get('/models/{id}', [CarModelController::class, 'show']);

// ---------- Admin routes (need the X-Admin-Key header) ----------
Route::prefix('admin')->middleware(['admin', 'throttle:60,1'])->group(function () {
    // Used by the admin login screen to check the key
    Route::get('/check', fn () => response()->json([
        'success' => true,
        'message' => 'Admin key is valid',
        'data' => null,
    ]));

    Route::post('/brands', [BrandController::class, 'store']);

    Route::post('/models', [CarModelController::class, 'store']);
    // File uploads can't be sent with PUT, so the frontend sends POST + _method=PUT
    Route::put('/models/{id}', [CarModelController::class, 'update']);
    Route::delete('/models/{id}', [CarModelController::class, 'destroy']);
});
