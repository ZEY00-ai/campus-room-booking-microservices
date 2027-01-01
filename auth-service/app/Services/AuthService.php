<?php

namespace App\Services;

use App\Models\User;
use Illuminate\Auth\AuthenticationException;
use PHPOpenSourceSaver\JWTAuth\JWTGuard;

class AuthService
{
    //logic service untuk register 
    public function register(array $data): array
    {
        $user = User::create($data);

        return $this->respond($this->guard()->login($user), $user);
    }

    //logic service untuk login
    public function login(string $email, string $password): array
    {
        $token = $this->guard()->attempt(['email' => $email, 'password' => $password]);

        if (! $token) {
            throw new AuthenticationException('Email atau password salah');
        }

        return $this->respond($token, $this->guard()->user());
    }

    //logic service untuk logout
    public function logout(): void
    {
        $this->guard()->logout();
    }

    //logic service untuk refresh token
    //menukar token lama yang masih berlaku dengan token baru, supaya user tidak perlu login ulang saat token habis
    //tidak terpakai
    public function refresh(): array
    {
        return $this->respond($this->guard()->refresh(), $this->guard()->user());
    }

    //membungkus jawaban yang di kirim ke aplikasi seteah berhasil
    private function respond(string $token, User $user): array
    {
        return [
            'user' => $user,
            'token' => $token,
            'token_type' => 'bearer',
            'expires_in' => $this->guard()->factory()->getTTL() * 60,
        ];
    }

    //jalan pintas ke guard yang digunakan untuk mengautentikasi user
    private function guard(): JWTGuard
    {
        return auth('api');
    }
}