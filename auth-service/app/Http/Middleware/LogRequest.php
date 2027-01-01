<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Symfony\Component\HttpFoundation\Response;

class LogRequest
{
    //middleware untuk mencatat log request yang masuk ke service
    public function handle(Request $request, Closure $next): Response
    {
        //mulai menghitung waktu eksekusi request
        $start = microtime(true);
        //ambil request id dari header, jika tidak ada buat baru (3)
        $requestId = $request->header('X-Request-ID') ?: (string) Str::uuid();

        $response = $next($request);

        $status = $response->getStatusCode();
        //mencatat log request ke stderr dengan format json, tampil di docker compose logs auth-service
        file_put_contents('php://stderr', json_encode([
            'time' => now()->toIso8601ZuluString(),//format waktu sekarang, fromat ISO UTC
            'level' => $status >= 500 ? 'error' : ($status >= 400 ? 'warn' : 'info'), //error kalau 500 keatas, warn kalau 400 keatas, info kalau dibawah 400
            'service' => 'auth-service',
            'requestId' => $requestId, //ambil dari (3)
            'method' => $request->method(),
            'path' => '/'.$request->path(),
            'status' => $status,//kode http
            'ms' => (int) round((microtime(true) - $start) * 1000), //durasi request dalam milidetik
        ], JSON_UNESCAPED_SLASHES).PHP_EOL); //JSON_UNESCAPED_SLASHES supaya tidak ada escape karakter di json, misal / jadi \/
        return $response;
    }
}