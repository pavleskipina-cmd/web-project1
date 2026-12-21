<?php

Flight::route('POST /auth/register', function () {
    Flight::json(Flight::authService()->register(fitpulse_request_data()), 201);
});

Flight::route('POST /auth/login', function () {
    Flight::json(Flight::authService()->login(fitpulse_request_data()), 200);
});
