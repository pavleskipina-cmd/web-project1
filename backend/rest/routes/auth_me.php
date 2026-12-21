<?php

Flight::route('GET /auth/me', function () {
    Flight::json(Flight::authService()->get_current_user(Flight::get('user')));
});

Flight::route('PUT /auth/me', function () {
    Flight::json(Flight::authService()->update_current_user(
        fitpulse_request_data(),
        Flight::get('user')
    ));
});
