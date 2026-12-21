<?php

Flight::route('GET /nutrition_logs', function () {
    $current_user = Flight::get('user');
    $query = Flight::request()->query->getData();
    if (isset($query['user_id'])) {
        if (isset($query['date'])) {
            Flight::json(Flight::nutritionLogService()->get_by_user_and_date(
                (int) $query['user_id'],
                $query['date'],
                $current_user
            ));
            return;
        }
        Flight::json(Flight::nutritionLogService()->get_by_user_id(
            (int) $query['user_id'],
            $current_user
        ));
        return;
    }
    Flight::json(Flight::nutritionLogService()->get_all($current_user));
});

Flight::route('GET /users/@id:[0-9]+/nutrition-logs', function ($id) {
    $query = Flight::request()->query->getData();
    if (isset($query['date'])) {
        Flight::json(Flight::nutritionLogService()->get_by_user_and_date(
            (int) $id,
            $query['date'],
            Flight::get('user')
        ));
        return;
    }
    Flight::json(Flight::nutritionLogService()->get_by_user_id((int) $id, Flight::get('user')));
});

Flight::route('GET /nutrition_logs/@id:[0-9]+', function ($id) {
    Flight::json(Flight::nutritionLogService()->get_by_id((int) $id, Flight::get('user')));
});

Flight::route('POST /nutrition_logs', function () {
    $log = fitpulse_request_data();
    Flight::json(Flight::nutritionLogService()->add($log, Flight::get('user')), 201);
});

Flight::route('PUT /nutrition_logs/@id:[0-9]+', function ($id) {
    $log = fitpulse_request_data();
    Flight::json(Flight::nutritionLogService()->update($log, (int) $id, Flight::get('user')));
});

Flight::route('PATCH /nutrition_logs/@id:[0-9]+', function ($id) {
    $log = fitpulse_request_data();
    Flight::json(Flight::nutritionLogService()->update($log, (int) $id, Flight::get('user')));
});

Flight::route('DELETE /nutrition_logs/@id:[0-9]+', function ($id) {
    Flight::nutritionLogService()->delete((int) $id, Flight::get('user'));
    Flight::json([
        'message' => 'Nutrition log deleted successfully.'
    ], 200);
});
