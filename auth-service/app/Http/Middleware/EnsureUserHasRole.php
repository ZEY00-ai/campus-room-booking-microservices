<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureUserHasRole
{
    /**
     * Handle an incoming request.
     *
     * @param  Closure(Request): (Response)  $next
     */
    public function handle(Request $request, Closure $next, string ...$roles): Response
    {
        //memastikan user yang sedang login memiliki role yang sesuai dengan parameter $roles, jika tidak maka akses di tolak
        if(! in_array($request->user()?->role, $roles, true)){
            abort(403,'akses di tolak');
        }
        return $next($request);
    }
}
