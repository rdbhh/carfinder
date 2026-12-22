<?php

/*
|--------------------------------------------------------------------------
| Cross-Origin Resource Sharing (CORS)
|--------------------------------------------------------------------------
| The React app runs on a different origin than this API, so the browser
| asks for permission first (a "preflight" request). Laravel's built-in
| CORS middleware answers it using these settings.
|
| Set FRONTEND_URL in .env to allow another origin (comma separated),
| e.g. FRONTEND_URL=https://carfinder.example.com
*/

return [

    'paths' => ['api/*'],

    'allowed_methods' => ['*'],

    'allowed_origins' => array_values(array_filter(array_map(
        'trim',
        explode(',', env('FRONTEND_URL', 'http://localhost:5173,http://127.0.0.1:5173'))
    ))),

    // Any local dev port (Vite moves to 5174, 5175... when 5173 is taken)
    'allowed_origins_patterns' => ['#^http://(localhost|127\.0\.0\.1):\d+$#'],

    'allowed_headers' => ['*'],

    'exposed_headers' => [],

    'max_age' => 0,

    'supports_credentials' => false,

];
