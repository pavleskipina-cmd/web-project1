<?php

use Firebase\JWT\JWT;

class AuthService
{
    public function register($data)
    {
        if (!is_array($data)) {
            $data = [];
        }
        $this->assert_token_configuration();

        $user = [
            'name' => $data['name'] ?? null,
            'email' => $data['email'] ?? null,
            'password' => $data['password'] ?? null,
            'role' => Roles::USER
        ];
        $created_user = Flight::userService()->add($user);
        $token = $this->create_token($created_user);

        Logger::info('User registration succeeded.');

        return [
            'user' => $this->public_user($created_user),
            'token' => $token
        ];
    }

    public function login($data)
    {
        if (!is_array($data)) {
            $data = [];
        }
        $email = isset($data['email']) && is_string($data['email'])
            ? trim($data['email'])
            : '';
        $password = isset($data['password']) && is_string($data['password'])
            ? $data['password']
            : '';
        $record = $email !== ''
            ? Flight::userService()->get_authentication_record_by_email($email)
            : null;

        if (!$record || $password === '' || !password_verify($password, $record['password_hash'])) {
            Logger::error('Login failed.');
            throw new UnauthorizedException('Invalid email or password.');
        }

        $user = Flight::userService()->get_by_id((int) $record['id']);
        $token = $this->create_token($user);
        Logger::info('User login succeeded.');

        return [
            'user' => $this->public_user($user),
            'token' => $token
        ];
    }

    public function get_current_user($current_user)
    {
        return $this->public_user(
            Flight::userService()->get_by_id((int) $current_user['id'])
        );
    }

    public function update_current_user($data, $current_user)
    {
        if (!is_array($data)) {
            $data = [];
        }
        $updates = array_intersect_key($data, ['name' => true, 'email' => true]);
        if (empty($updates)) {
            throw new ValidationException('At least one of name or email must be provided.');
        }

        $updated_user = Flight::userService()->update($updates, (int) $current_user['id']);
        return $this->public_user($updated_user);
    }

    private function create_token($user)
    {
        $this->assert_token_configuration();

        $issued_at = time();
        return JWT::encode([
            'user' => $this->public_user($user),
            'iat' => $issued_at,
            'exp' => $issued_at + Config::JWT_EXPIRATION()
        ], Config::JWT_SECRET(), 'HS256');
    }

    private function assert_token_configuration()
    {
        $secret = Config::JWT_SECRET();
        $expiration = Config::JWT_EXPIRATION();

        if (!is_string($secret) || trim($secret) === '') {
            throw new RuntimeException('JWT_SECRET is not configured.');
        }
        if ($expiration <= 0) {
            throw new RuntimeException('JWT_EXPIRATION must be a positive number of seconds.');
        }
    }

    private function public_user($user)
    {
        unset($user['password'], $user['password_hash']);
        return $user;
    }
}
