<?php

Flight::route('GET /workouts', function () {
    $current_user = Flight::get('user');
    $query = Flight::request()->query->getData();
    if (isset($query['user_id'])) {
        Flight::json(Flight::workoutService()->get_by_user_id((int) $query['user_id'], $current_user));
        return;
    }
    Flight::json(Flight::workoutService()->get_all($current_user));
});

Flight::route('GET /users/@id:[0-9]+/workouts', function ($id) {
    Flight::json(Flight::workoutService()->get_by_user_id((int) $id, Flight::get('user')));
});

Flight::route('GET /workouts/@id:[0-9]+', function ($id) {
    Flight::json(Flight::workoutService()->get_by_id((int) $id, Flight::get('user')));
});

Flight::route('POST /workouts', function () {
    $workout = fitpulse_request_data();
    Flight::json(Flight::workoutService()->add($workout, Flight::get('user')), 201);
});

Flight::route('PUT /workouts/@id:[0-9]+', function ($id) {
    $workout = fitpulse_request_data();
    Flight::json(Flight::workoutService()->update($workout, (int) $id, Flight::get('user')));
});

Flight::route('PATCH /workouts/@id:[0-9]+', function ($id) {
    $workout = fitpulse_request_data();
    Flight::json(Flight::workoutService()->update($workout, (int) $id, Flight::get('user')));
});

Flight::route('DELETE /workouts/@id:[0-9]+', function ($id) {
    Flight::workoutService()->delete((int) $id, Flight::get('user'));
    Flight::json([
        'message' => 'Workout deleted successfully.'
    ], 200);
});
//ADMIN only access to all workouts, GET, POST, PUT, PATCH, DELETE. Users can only access their own workouts.