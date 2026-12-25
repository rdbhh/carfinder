<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;
use Tests\TestCase;

class AuthTest extends TestCase
{
    use RefreshDatabase;

    private function signUp(array $overrides = [])
    {
        return $this->postJson('/api/auth/register', array_merge([
            'name' => 'Sam',
            'email' => 'Sam@Example.com',
            'password' => 'long-enough',
            'password_confirmation' => 'long-enough',
            'role' => 'seller',
        ], $overrides));
    }

    public function test_sign_up_log_in_and_log_out(): void
    {
        $this->signUp()->assertCreated()
            ->assertJsonPath('data.user.role', 'seller')
            ->assertJsonPath('data.user.email', 'sam@example.com')
            ->assertJsonMissingPath('data.user.password');

        $login = ['email' => 'SAM@example.com', 'password' => 'long-enough'];
        $token = $this->postJson('/api/auth/login', $login)->assertOk()->json('data.token');

        $this->withToken($token)->getJson('/api/auth/me')->assertOk()->assertJsonPath('data.name', 'Sam');
        $this->withToken($token)->postJson('/api/auth/logout')->assertOk();

        $this->app['auth']->forgetGuards();
        $this->withToken($token)->getJson('/api/auth/me')->assertUnauthorized();
    }

    public function test_sign_up_is_validated_and_cannot_create_an_admin(): void
    {
        $this->signUp(['role' => 'admin'])->assertStatus(422)->assertJsonStructure(['errors' => ['role']]);
        $this->signUp(['password' => 'short', 'password_confirmation' => 'short'])->assertStatus(422);
        $this->signUp(['password_confirmation' => 'different'])->assertStatus(422);
        $this->assertSame(0, User::count());

        $this->signUp()->assertCreated();
        $this->signUp(['email' => 'SAM@EXAMPLE.COM'])->assertStatus(422)->assertJsonStructure(['errors' => ['email']]);
    }

    public function test_wrong_password_is_refused_and_guessing_is_limited(): void
    {
        $user = User::factory()->create();
        $wrong = ['email' => $user->email, 'password' => 'nope'];

        for ($i = 0; $i < 5; $i++) {
            $this->postJson('/api/auth/login', $wrong)->assertStatus(422);
        }
        $this->postJson('/api/auth/login', $wrong)->assertStatus(429);
    }

    public function test_an_expired_session_is_refused(): void
    {
        $token = User::factory()->create()->createToken('web', ['*'], now()->subMinute())->plainTextToken;

        $this->withToken($token)->getJson('/api/auth/me')->assertUnauthorized();
        $this->get('/api/auth/me')->assertUnauthorized(); // no Accept header: still JSON, no redirect
    }

    public function test_password_reset(): void
    {
        Notification::fake();
        $user = User::factory()->create();
        $user->createToken('web');

        $this->postJson('/api/auth/forgot-password', ['email' => 'nobody@example.com'])->assertOk();
        Notification::assertNothingSent();

        $this->postJson('/api/auth/forgot-password', ['email' => $user->email])->assertOk();

        $token = null;
        Notification::assertSentTo($user, ResetPassword::class, function ($mail) use ($user, &$token) {
            $token = $mail->token;

            return str_starts_with($mail->toMail($user)->actionUrl, config('app.frontend_url') . '/reset-password?token=');
        });

        $new = ['email' => $user->email, 'password' => 'brand-new-one', 'password_confirmation' => 'brand-new-one'];
        $this->postJson('/api/auth/reset-password', $new + ['token' => 'wrong'])->assertStatus(422);
        $this->postJson('/api/auth/reset-password', $new + ['token' => $token])->assertOk();
        $this->assertSame(0, $user->tokens()->count());
        $this->postJson('/api/auth/reset-password', $new + ['token' => $token])->assertStatus(422);

        $this->postJson('/api/auth/login', ['email' => $user->email, 'password' => 'brand-new-one'])->assertOk();
    }

    public function test_make_admin_command(): void
    {
        $user = User::factory()->create();

        $this->artisan('user:make-admin', ['email' => 'nobody@example.com'])->assertFailed();
        $this->artisan('user:make-admin', ['email' => $user->email])->assertSuccessful();
        $this->assertTrue($user->fresh()->isAdmin());
    }
}
