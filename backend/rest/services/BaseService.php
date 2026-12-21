<?php
require_once __DIR__ . '/../../utils/exceptions.php';
require_once __DIR__ . '/../../utils/Validator.php';
require_once __DIR__ . '/../../utils/Roles.php';

/**
 * BaseService: common business logic for every entity.
 *
 * Problems are signalled with EXCEPTIONS (utils/exceptions.php) that carry an HTTP status code.
 *
 * Child services override validate() with their own rules and can override
 * any CRUD method when an entity needs special behaviour.
 * Services are the ONLY layer that calls the DAOs.
 */
class BaseService
{
    protected $dao;
    /** Used in error messages, e.g. "Event not found." */
    protected $entity_name = 'Entity';

    public function __construct($dao)
    {
        $this->dao = $dao;
    }

    public function get_all($current_user = null)
    {
        return $this->dao->get_all();
    }

    public function get_by_id($id, $current_user = null)
    {
        $entity = $this->dao->get_by_id($id);
        if (!$entity) {
            throw new NotFoundException("{$this->entity_name} not found.");
        }
        return $entity;
    }

    public function add($entity, $current_user = null)
    {
        $this->validate($entity);
        $created = $this->dao->add($entity);
        return $this->dao->get_by_id($created['id']);
    }

    public function update($entity, $id, $current_user = null)
    {
        $this->get_by_id($id, $current_user); // 404 before ownership checks
        $this->validate($entity, $id);
        $this->dao->update($entity, $id);
        return $this->dao->get_by_id($id);
    }

    public function delete($id, $current_user = null)
    {
        $this->get_by_id($id);
        $this->dao->delete($id);
    }

    /**
     * Throw a ValidationException when $entity breaks a rule.
     * $id is null when creating and the entity id when updating.
     */
    protected function validate($entity, $id = null)
    {
    }

    protected function assert_authenticated_user($current_user)
    {
        if (!is_array($current_user)
            || !isset($current_user['id'], $current_user['role'])
            || filter_var($current_user['id'], FILTER_VALIDATE_INT) === false
        ) {
            throw new UnauthorizedException('Authentication is required.');
        }
    }

    protected function check_owner($entity, $current_user)
    {
        $this->assert_authenticated_user($current_user);
        if ($current_user['role'] === Roles::ADMIN) {
            return;
        }

        if ((int) $entity['user_id'] !== (int) $current_user['id']) {
            throw new ForbiddenException('You do not have permission to do this.');
        }
    }
}

