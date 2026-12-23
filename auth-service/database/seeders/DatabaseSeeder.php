<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
       User::unguarded(fn () => User::updateOrCreate(
        ['email' => 'admin@kampus.test'],
        ['name' => 'Admin', 'password' => '12345678', 'role' => 'admin'],
    ));
    }
}
