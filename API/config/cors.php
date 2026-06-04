<?php
return [
    'paths' => ['*'], // Or specify your API routes like ['api/*', 'leads']
    'allowed_methods' => ['*'], // Or specify methods like ['GET', 'POST', 'OPTIONS']
    'allowed_origins' => ['http://localhost:5173'], // Only this origin is allowed
    'allowed_origins_patterns' => [],
    'allowed_headers' => ['*'],
    'exposed_headers' => [],
    'max_age' => 0,
    'supports_credentials' => false,
];