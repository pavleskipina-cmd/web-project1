<?php

Flight::route('GET /reviews', function () {
    $current_user = Flight::get('user');
    $query = Flight::request()->query->getData();
    if (isset($query['user_id'])) {
        Flight::json(Flight::reviewService()->get_by_user_id((int) $query['user_id'], $current_user));
        return;
    }
    if (isset($query['workout_id'])) {
        Flight::json(Flight::reviewService()->get_by_workout_id((int) $query['workout_id'], $current_user));
        return;
    }
    Flight::json(Flight::reviewService()->get_all($current_user));
});

Flight::route('GET /users/@id:[0-9]+/reviews', function ($id) {
    Flight::json(Flight::reviewService()->get_by_user_id((int) $id, Flight::get('user')));
});

Flight::route('GET /workouts/@id:[0-9]+/reviews', function ($id) {
    Flight::json(Flight::reviewService()->get_by_workout_id((int) $id, Flight::get('user')));
});

Flight::route('GET /reviews/@id:[0-9]+', function ($id) {
    Flight::json(Flight::reviewService()->get_by_id((int) $id, Flight::get('user')));
});

Flight::route('POST /reviews', function () {
    $review = fitpulse_request_data();
    Flight::json(Flight::reviewService()->add($review, Flight::get('user')), 201);
});

Flight::route('PUT /reviews/@id:[0-9]+', function ($id) {
    $review = fitpulse_request_data();
    Flight::json(Flight::reviewService()->update($review, (int) $id, Flight::get('user')));
});

Flight::route('PATCH /reviews/@id:[0-9]+', function ($id) {
    $review = fitpulse_request_data();
    Flight::json(Flight::reviewService()->update($review, (int) $id, Flight::get('user')));
});

Flight::route('DELETE /reviews/@id:[0-9]+', function ($id) {
    Flight::reviewService()->delete((int) $id, Flight::get('user'));
    Flight::json([
        'message' => 'Review deleted successfully.'
    ], 200);
});
