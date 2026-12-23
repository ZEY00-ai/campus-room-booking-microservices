<?php

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;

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
    $this->actingAs(User::create(['name' => 'A', 'email' => 'a@x.test', 'password' => 'password123']), 'api')
        ->getJson('/api/users')->assertForbidden();

    $this->actingAs(User::forceCreate(['name' => 'B', 'email' => 'b@x.test', 'password' => 'password123', 'role' => 'admin']), 'api')
        ->getJson('/api/users')->assertOk();
});