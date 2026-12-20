<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Protects the admin routes with a shared secret sent in the X-Admin-Key header.
 * Simple on purpose: enough to keep visitors out of a small portfolio project.
 */
class AdminKey
{
    public function handle(Request $request, Closure $next): Response
    {
        $expected = (string) config('carfinder.admin_key');
        $given = (string) $request->header('X-Admin-Key', '');

        if ($expected === '' || !hash_equals($expected, $given)) {
            return response()->json([
                'success' => false,
                'message' => 'Invalid or missing admin key',
                'errors' => null,
            ], 401);
        }

        return $next($request);
    }
}
