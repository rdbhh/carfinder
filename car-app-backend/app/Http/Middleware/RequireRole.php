<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/** Only lets the given roles through, e.g. ->middleware('role:seller,admin'). Use after auth:sanctum. */
class RequireRole
{
    public function handle(Request $request, Closure $next, string ...$roles): Response
    {
        abort_unless(in_array($request->user()->role, $roles, true), 403, 'Your account is not allowed to do this');

        return $next($request);
    }
}
