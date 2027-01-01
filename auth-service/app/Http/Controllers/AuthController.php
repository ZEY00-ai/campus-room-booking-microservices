<?php

namespace App\Http\Controllers;

use App\Services\AuthService;
use Illuminate\Http\Request;

class AuthController extends Controller
{
    public function __construct(private AuthService $auth) {}

    public function register(Request $request)
    {
        //mengubah email menjadi huruf kecil supaya tidak ada duplikat email karena perbedaan huruf besar kecil
        $request->merge(['email' => strtolower((string) $request->input('email'))]);
        $data = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|unique:users|ends_with:' . config('app.campus_email_domains'),//memastikan email yang digunakan adalah email kampus
            'password' => 'required|string|min:8',
        ], [
            'email.ends_with' => 'Gunakan email kampus.',
        ]);

        return response()->json($this->auth->register($data), 201); //mengembalikan status code 201 untuk menandakan data berhasil dibuat
    }

    public function login(Request $request)
    {
        //validation input login
        $data = $request->validate([
            'email' => 'required|email',
            'password' => 'required|string'
        ]);

        return $this->auth->login($data['email'], $data['password']); 
    }

    public function logout(Request $request)
    {
        $this->auth->logout();

        return response()->noContent();//mengembalikan status code 204 untuk menandakan data berhasil dihapus
    }

    public function me(Request $request) // mengambil informasi yang sedang login
    {
        return $request->user();
    }

    //mengambil token baru untuk user yang sedang login
    //tidak terpakai
    public function refresh()
    {
        return $this->auth->refresh();
    }
}
