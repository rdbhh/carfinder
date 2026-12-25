<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\BrandController;
use App\Http\Controllers\CarModelController;
use App\Http\Controllers\CarRequestController;
use App\Http\Controllers\FavoriteController;
use Illuminate\Support\Facades\Route;

// CORS is handled globally by Laravel using config/cors.php

// ---------- Public routes ----------
Route::get('/brands', [BrandController::class, 'index']);
Route::get('/brands/{id}', [BrandController::class, 'show']);
Route::get('/brands/{id}/models', [CarModelController::class, 'byBrand']);

Route::get('/models', [CarModelController::class, 'index']);
Route::get('/models/{id}', [CarModelController::class, 'show']);
Route::post('/models/{id}/requests', [CarRequestController::class, 'store'])->middleware('throttle:car-requests');

// ---------- Accounts ----------
Route::prefix('auth')->group(function () {
    // strict limit (see AppServiceProvider), because these can be used to guess passwords
    Route::middleware('throttle:auth')->group(function () {
        Route::post('/register', [AuthController::class, 'register']);
        Route::post('/login', [AuthController::class, 'login']);
        Route::post('/forgot-password', [AuthController::class, 'forgotPassword']);
        Route::post('/reset-password', [AuthController::class, 'resetPassword']);
    });

    Route::middleware('auth:sanctum')->group(function () {
        Route::get('/me', [AuthController::class, 'me']);
        Route::post('/logout', [AuthController::class, 'logout']);
    });
});

// ---------- Every account: its favorite cars ----------
Route::middleware(['auth:sanctum', 'throttle:favorites'])->prefix('favorites')->group(function () {
    Route::get('/', [FavoriteController::class, 'index']);
    Route::post('/', [FavoriteController::class, 'store']);
    Route::delete('/', [FavoriteController::class, 'clear']);
    Route::delete('/{id}', [FavoriteController::class, 'destroy']);
});

// ---------- Sellers (their own cars) and admins (every car) ----------
Route::middleware(['auth:sanctum', 'role:seller,admin', 'throttle:60,1'])->group(function () {
    Route::get('/my/models', [CarModelController::class, 'mine']);
    Route::get('/requests', [CarRequestController::class, 'index']);
    Route::post('/models', [CarModelController::class, 'store']);
    // File uploads can't be sent with PUT, so the frontend sends POST + _method=PUT
    Route::put('/models/{id}', [CarModelController::class, 'update']);
    Route::delete('/models/{id}', [CarModelController::class, 'destroy']);
});

// ---------- Admins only ----------
Route::middleware(['auth:sanctum', 'role:admin', 'throttle:60,1'])->group(function () {
    Route::post('/brands', [BrandController::class, 'store']);
});
