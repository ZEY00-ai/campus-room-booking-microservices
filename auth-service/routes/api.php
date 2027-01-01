<?php

use App\Http\Controllers\AuthController;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

// Route::get('/user', function (Request $request) {
//     return $request->user();
// })->middleware('auth:sanctum');

Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:5,1');

Route::middleware('auth:api')->group(function () {
    Route::get('/me', [AuthController::class, 'me']); //mengambil informasi user yang sedang login
    Route::post('/logout', [AuthController::class, 'logout']); //menghapus token yang sedang digunakan user untuk logout
    Route::post('/refresh', [AuthController::class, 'refresh']); 

    Route::get('/users', fn () => User::paginate())->middleware('role:admin'); //mengambil daftar user yang ada di database, hanya bisa diakses oleh user dengan role admin
});