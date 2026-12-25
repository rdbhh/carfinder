<?php

use App\Models\User;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

// There is no way to become admin through the site: sign up first, then run this on the server.
Artisan::command('user:make-admin {email}', function (string $email) {
    $user = User::where('email', strtolower($email))->first();

    if (!$user) {
        $this->error('No account uses that email. Sign up on the site first, then run this again.');

        return 1;
    }

    $user->forceFill(['role' => User::ADMIN])->save();
    $this->info("{$user->name} is now an admin.");

    return 0;
})->purpose('Give an existing account the admin role');

Schedule::command('sanctum:prune-expired --hours=24')->daily();
