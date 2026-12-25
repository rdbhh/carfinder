<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    private const PASSWORD_RULES = ['required', 'string', 'min:8', 'max:72', 'confirmed'];

    /** Create a visitor or seller account and log it in. */
    public function register(Request $request)
    {
        $this->normaliseEmail($request);

        $data = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:users,email',
            'password' => self::PASSWORD_RULES,
            // admin is left out on purpose: see `php artisan user:make-admin`
            'role' => ['required', Rule::in([User::VISITOR, User::SELLER])],
        ], [
            'email.unique' => 'An account with this email already exists',
            'role.*' => 'Choose a visitor or a seller account',
        ]);

        $user = new User($data);
        $user->role = $data['role'];
        $user->save();

        return $this->successResponse($this->session($user), 'Account created successfully', 201);
    }

    public function login(Request $request)
    {
        $this->normaliseEmail($request);

        $data = $request->validate([
            'email' => 'required|string|email',
            'password' => 'required|string',
        ]);

        $user = User::where('email', $data['email'])->first();

        if (!$user || !Hash::check($data['password'], $user->password)) {
            // same message for both cases, so it doesn't give away which part was wrong
            throw ValidationException::withMessages(['email' => 'The email or password is not correct']);
        }

        return $this->successResponse($this->session($user), 'Logged in successfully');
    }

    /** Ends this session only; other devices stay logged in. */
    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();

        return $this->successResponse(null, 'Logged out successfully');
    }

    public function me(Request $request)
    {
        return $this->successResponse($request->user(), 'Account retrieved successfully');
    }

    /** Email a reset link. The answer is the same whether or not the account exists. */
    public function forgotPassword(Request $request)
    {
        $this->normaliseEmail($request);
        Password::sendResetLink($request->validate(['email' => 'required|string|email']));

        return $this->successResponse(null, 'If that email has an account, a reset link is on its way');
    }

    public function resetPassword(Request $request)
    {
        $this->normaliseEmail($request);

        $data = $request->validate([
            'token' => 'required|string',
            'email' => 'required|string|email',
            'password' => self::PASSWORD_RULES,
        ]);

        $status = Password::reset($data, function (User $user, string $password) {
            $user->forceFill(['password' => $password, 'remember_token' => Str::random(60)])->save();
            // log out everywhere, in case someone else knew the old password
            $user->tokens()->delete();
        });

        if ($status !== Password::PASSWORD_RESET) {
            throw ValidationException::withMessages(['email' => 'This reset link is not valid or has expired']);
        }

        return $this->successResponse(null, 'Password changed. You can now log in');
    }

    private function session(User $user): array
    {
        return [
            'token' => $user->createToken('web', ['*'], now()->addDays(30))->plainTextToken,
            'user' => $user,
        ];
    }

    private function normaliseEmail(Request $request): void
    {
        if (is_string($request->input('email'))) {
            $request->merge(['email' => Str::lower($request->input('email'))]);
        }
    }
}
