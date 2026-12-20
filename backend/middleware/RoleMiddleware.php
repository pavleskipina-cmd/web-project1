<?php

class RoleMiddleware
{
    private $allowed_roles;

    public function __construct($allowed_roles)
    {
        $this->allowed_roles = $allowed_roles;
    }

    public function before($params = [])
    {
        $user = Flight::get('user');
        if (!is_array($user) || !in_array($user['role'] ?? null, $this->allowed_roles, true)) {
            throw new ForbiddenException('You do not have permission to do this.');
        }
    }
}
//uses authMiddleware to check if user is logged in and has the required role to access the route. If not, it throws a ForbiddenException.