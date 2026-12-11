<?php
require_once __DIR__ . '/../dao/NutritionLogDao.php';
require_once __DIR__ . '/../dao/UserDao.php';
require_once __DIR__ . '/BaseService.php';

class NutritionLogService extends BaseService
{
    protected $user_dao;

    public function __construct($dao = null, $user_dao = null)
    {
        parent::__construct($dao ?: new NutritionLogDao());
        $this->user_dao = $user_dao ?: new UserDao();
    }

    protected function validate($log, $id = null)
    {
        Validator::required($log, [
            'user_id',
            'meal_type',
            'calories',
            'protein_grams',
            'date'
        ]);
        Validator::integer($log['user_id'], 'user_id', 1);
        Validator::length($log['meal_type'], 'meal_type', 1, 50);
        Validator::date($log['date'], 'date');
        Validator::integer($log['calories'], 'calories', 0);

        if (!is_numeric($log['protein_grams']) || (float) $log['protein_grams'] < 0) {
            throw new ValidationException("Field 'protein_grams' must be a non-negative number.");
        }

        $user = $this->user_dao->get_by_id($log['user_id']);
        if (!$user) {
            throw new NotFoundException("User not found.");
        }
    }

    public function get_all($current_user = null)
    {
        $this->assert_authenticated_user($current_user);
        if ($current_user['role'] === Roles::ADMIN) {
            return parent::get_all();
        }
        return $this->dao->get_by_user_id((int) $current_user['id']);
    }

    public function get_by_id($id, $current_user = null)
    {
        $log = parent::get_by_id($id);
        $this->check_owner($log, $current_user);
        return $log;
    }

    public function get_by_user_id($user_id, $current_user = null)
    {
        Validator::integer($user_id, 'user_id', 1);

        $user = $this->user_dao->get_by_id($user_id);
        if (!$user) {
            throw new NotFoundException("User not found.");
        }
        $this->assert_authenticated_user($current_user);
        if ($current_user['role'] !== Roles::ADMIN
            && (int) $user_id !== (int) $current_user['id']
        ) {
            throw new ForbiddenException('You do not have permission to do this.');
        }

        return $this->dao->get_by_user_id($user_id);
    }

    public function get_by_user_and_date($user_id, $date, $current_user = null)
    {
        Validator::integer($user_id, 'user_id', 1);
        Validator::date($date, 'date');

        $user = $this->user_dao->get_by_id($user_id);
        if (!$user) {
            throw new NotFoundException("User not found.");
        }
        $this->assert_authenticated_user($current_user);
        if ($current_user['role'] !== Roles::ADMIN
            && (int) $user_id !== (int) $current_user['id']
        ) {
            throw new ForbiddenException('You do not have permission to do this.');
        }

        return $this->dao->get_by_user_and_date($user_id, $date);
    }

    public function add($log, $current_user = null)
    {
        $this->assert_authenticated_user($current_user);
        $log['user_id'] = (int) $current_user['id'];
        return parent::add($log);
    }

    public function update($log, $id, $current_user = null)
    {
        $existing = parent::get_by_id($id);
        $this->check_owner($existing, $current_user);
        $log['user_id'] = ($current_user['role'] === Roles::ADMIN)
            ? $existing['user_id']
            : (int) $current_user['id'];
        return parent::update($log, $id, $current_user);
    }

    public function delete($id, $current_user = null)
    {
        $log = parent::get_by_id($id);
        $this->check_owner($log, $current_user);
        $this->dao->delete($id);
    }
}
