<?php

use Firebase\JWT\JWT;
use Firebase\JWT\Key;

class AuthMiddleware
{
    public function before($params = [])
    {
        $authorization = $_SERVER['HTTP_AUTHORIZATION']
            ?? $_SERVER['REDIRECT_HTTP_AUTHORIZATION']
            ?? '';

        if ($authorization === '' && function_exists('getallheaders')) {
            foreach (getallheaders() as $name => $value) {
                if (strcasecmp($name, 'Authorization') === 0) {
                    $authorization = $value;
                    break;
                }
            }
        }

        if (!preg_match('/^Bearer\s+(\S+)$/i', trim((string) $authorization), $matches)) {
            throw new UnauthorizedException('Authentication is required.');
        }

        $secret = Config::JWT_SECRET();
        if (!is_string($secret) || trim($secret) === '') {
            throw new RuntimeException('JWT_SECRET is not configured.');
        }

        try {
            $decoded = JWT::decode($matches[1], new Key($secret, 'HS256'));
        } catch (Throwable $exception) {
            throw new UnauthorizedException('The token is invalid or expired.');
        }

        if (!isset($decoded->user, $decoded->iat, $decoded->exp)
            || !is_object($decoded->user)
            || !is_numeric($decoded->iat)
            || !is_numeric($decoded->exp)
        ) {
            throw new UnauthorizedException('The token is invalid or expired.');
        }

        $user = (array) $decoded->user;
        if (!isset($user['id'], $user['role'])
            || filter_var($user['id'], FILTER_VALIDATE_INT) === false
            || (int) $user['id'] < 1
            || !in_array($user['role'], [Roles::ADMIN, Roles::USER], true)
        ) {
            throw new UnauthorizedException('The token is invalid or expired.');
        }

        Flight::set('user', $user);
    }
}
