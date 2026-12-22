<?php

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;

uses(RefreshDatabase::class);

test('register, login, me, dan logout', function () {
    $user = ['name' => 'Budi', 'email' => 'budi@example.com', 'password' => 'password123'];

    $this->postJson('/api/register', $user)
        ->assertCreated()
        ->assertJsonStructure(['token']);

    $this->postJson('/api/login', ['email' => $user['email'], 'password' => 'salah'])
        ->assertUnauthorized();

    $token = $this->postJson('/api/login', ['email' => $user['email'], 'password' => $user['password']])
        ->assertOk()
        ->json('token');

    $this->withToken($token)->getJson('/api/me')
        ->assertOk()
        ->assertJson(['email' => $user['email']]);

    $this->withToken($token)->postJson('/api/logout')->assertNoContent();
});

test('endpoint users hanya untuk admin', function () {
    Sanctum::actingAs(User::create(['name' => 'A', 'email' => 'a@x.test', 'password' => 'password123']));
    $this->getJson('/api/users')->assertForbidden();

    Sanctum::actingAs(User::forceCreate(['name' => 'B', 'email' => 'b@x.test', 'password' => 'password123', 'role' => 'admin']));
    $this->getJson('/api/users')->assertOk();
});