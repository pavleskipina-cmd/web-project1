<?php

class RequestLogMiddleware
{
    private $started_at;

    public function register()
    {
        $this->started_at = microtime(true);
        register_shutdown_function([$this, 'log_request']);
    }
    
    public function log_request()
    {
        $request = Flight::request();
        $url = parse_url($request->url, PHP_URL_PATH);
        $user = Flight::get('user');
        $status = http_response_code();

        if ($status === false) {
            $status = 200;
        }

        Logger::info(sprintf(
            'method=%s route=%s status=%d user_id=%s role=%s duration_ms=%.2f',
            $request->method,
            $url ?: '/',
            $status,
            is_array($user) && isset($user['id']) ? $user['id'] : '-',
            is_array($user) && isset($user['role']) ? $user['role'] : '-',
            (microtime(true) - $this->started_at) * 1000
        ));
    }
}
