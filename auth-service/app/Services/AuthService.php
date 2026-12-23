<?php

namespace App\Services;

use App\Models\User;
use Illuminate\Auth\AuthenticationException;
use PHPOpenSourceSaver\JWTAuth\JWTGuard;

class AuthService
{
    public function register(array $data): array
    {
        $user = User::create($data);

        return $this->respond($this->guard()->login($user), $user);
    }

    public function login(string $email, string $password): array
    {
        $token = $this->guard()->attempt(['email' => $email, 'password' => $password]);

        if (! $token) {
            throw new AuthenticationException('Email atau password salah');
        }

        return $this->respond($token, $this->guard()->user());
    }

    public function logout(): void
    {
        $this->guard()->logout();
    }

    public function refresh(): array
    {
        return $this->respond($this->guard()->refresh(), $this->guard()->user());
    }

    private function respond(string $token, User $user): array
    {
        return [
            'user' => $user,
            'token' => $token,
            'token_type' => 'bearer',
            'expires_in' => $this->guard()->factory()->getTTL() * 60,
        ];
    }

    private function guard(): JWTGuard
    {
        return auth('api');
    }
}