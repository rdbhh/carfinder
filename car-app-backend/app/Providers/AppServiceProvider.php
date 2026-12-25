<?php

namespace App\Providers;

use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;
use Illuminate\Support\Str;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        RateLimiter::for('auth', fn (Request $request) => [
            Limit::perMinute(20)->by('ip:' . $request->ip()),
            Limit::perMinute(5)->by('account:' . $request->path() . $request->ip()
                . (is_string($request->input('email')) ? Str::lower($request->input('email')) : '')),
        ]);

        // Anyone can send these, so keep spam down
        RateLimiter::for('car-requests', fn (Request $request) => Limit::perMinute(5)->by($request->ip()));

        // Roomy, because every tap on a heart is a request
        RateLimiter::for('favorites', fn (Request $request) => Limit::perMinute(120)->by($request->user()->id));

        // The reset page is in the React app, not in Laravel
        ResetPassword::createUrlUsing(fn ($user, string $token) => config('app.frontend_url')
            . '/reset-password?' . http_build_query(['token' => $token, 'email' => $user->email]));
    }
}
