<?php

class ErrorMiddleware
{
    public function handle($exception)
    {
        $status = $exception instanceof HttpException ? $exception->get_status() : 500;
        $message = $status < 500
            ? $exception->getMessage()
            : 'Something went wrong on the server. Please try again later.';
       
       
            //cheks if the staus is lower than 500, if it is lower than 500 
            // it will log the error and return the error message to the user. 
            // If it is higher than 500 it will log the error and return a generic error message to the user.
        if (in_array($status, [401, 403, 500], true)) {
            $this->log_error($status, $exception);
        }

        http_response_code($status);
        header('Content-Type: application/json');
        echo json_encode([
            'status' => $status,
            'error' => $message
        ]);
    }

    public function not_found()
    {
        $request = Flight::request();
        $url = parse_url($request->url, PHP_URL_PATH);
        Flight::json([
            'status' => 404,
            'error' => 'Endpoint ' . $request->method . ' ' . ($url ?: '/') . ' does not exist.'
        ], 404);
    }

    private function log_error($status, $exception)
    {
        $request = Flight::request();
        $url = parse_url($request->url, PHP_URL_PATH);
        Logger::error(sprintf(
            'HTTP %d method=%s route=%s exception=%s',
            $status,
            $request->method,
            $url ?: '/',
            get_class($exception)
        ));
    }
}
