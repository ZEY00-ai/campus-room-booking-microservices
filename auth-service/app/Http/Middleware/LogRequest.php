<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Symfony\Component\HttpFoundation\Response;

class LogRequest
{
    public function handle(Request $request, Closure $next): Response
    {
        $start = microtime(true);
        $requestId = $request->header('X-Request-ID') ?: (string) Str::uuid();

        $response = $next($request);

        $status = $response->getStatusCode();
        file_put_contents('php://stderr', json_encode([
            'time' => now()->toIso8601ZuluString(),
            'level' => $status >= 500 ? 'error' : ($status >= 400 ? 'warn' : 'info'),
            'service' => 'auth-service',
            'requestId' => $requestId,
            'method' => $request->method(),
            'path' => '/'.$request->path(),
            'status' => $status,
            'ms' => (int) round((microtime(true) - $start) * 1000),
        ], JSON_UNESCAPED_SLASHES).PHP_EOL);

        return $response;
    }
}