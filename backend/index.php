<?php
require_once __DIR__ . '/vendor/autoload.php';
require_once __DIR__ . '/config/config.php';
require_once __DIR__ . '/utils/exceptions.php';
require_once __DIR__ . '/utils/validator.php';
require_once __DIR__ . '/utils/Roles.php';
require_once __DIR__ . '/utils/Logger.php';
require_once __DIR__ . '/middleware/AuthMiddleware.php';
require_once __DIR__ . '/middleware/RoleMiddleware.php';
require_once __DIR__ . '/middleware/RequestLogMiddleware.php';
require_once __DIR__ . '/middleware/ErrorMiddleware.php';

require_once __DIR__ . '/rest/services/AuthService.php';
require_once __DIR__ . '/rest/services/UserService.php';
require_once __DIR__ . '/rest/services/WorkoutService.php';
require_once __DIR__ . '/rest/services/ExerciseService.php';
require_once __DIR__ . '/rest/services/NutritionLogService.php';
require_once __DIR__ . '/rest/services/ReviewService.php';
require_once __DIR__ . '/rest/services/RecipeService.php';

header('Content-Type: application/json');

$request = Flight::request();
$base_segments = explode('/', $request->base);
$encoded_base = implode('/', array_map(function ($segment) {
    return rawurlencode(rawurldecode($segment));
}, $base_segments));
if ($request->base !== $encoded_base) {
    $request->base = $encoded_base;
    if (strpos($request->url, $encoded_base) === 0) {
        $request->url = substr($request->url, strlen($encoded_base));
        if ($request->url === '') {
            $request->url = '/';
        }
    }
}

function fitpulse_request_data()
{
    $request = Flight::request();
    $data = $request->data->getData();
    $raw = $request->getBody();
    if (empty($data)) {
        $decoded = json_decode($raw, true);
        if (!is_array($decoded)) {
            $decoded = json_decode(file_get_contents('php://input'), true);
        }
        if (is_array($decoded)) {
            $data = $decoded;
        }
    }
    return $data;
}

Flight::register('authService', 'AuthService');
Flight::register('userService', 'UserService');
Flight::register('workoutService', 'WorkoutService');
Flight::register('exerciseService', 'ExerciseService');
Flight::register('nutritionLogService', 'NutritionLogService');
Flight::register('reviewService', 'ReviewService');
Flight::register('recipeService', 'RecipeService');

$errorMiddleware = new ErrorMiddleware();
Flight::map('error', [$errorMiddleware, 'handle']);
Flight::map('notFound', [$errorMiddleware, 'not_found']);

set_exception_handler(function ($exception) {
    Flight::error($exception);
});

require_once __DIR__ . '/rest/routes/auth.php';
require_once __DIR__ . '/rest/routes/documentation.php';

$requestLogMiddleware = new RequestLogMiddleware();
$requestLogMiddleware->register();

Flight::group('', function () {
    require __DIR__ . '/rest/routes/auth_me.php';

    Flight::group('', function () {
        require __DIR__ . '/rest/routes/users.php';
    }, [new RoleMiddleware([Roles::ADMIN])]);

    require __DIR__ . '/rest/routes/workouts.php';
    require __DIR__ . '/rest/routes/exercises.php';
    require __DIR__ . '/rest/routes/nutrition_logs.php';
    require __DIR__ . '/rest/routes/reviews.php';
    require __DIR__ . '/rest/routes/recipes.php';
}, [new AuthMiddleware()]);

Flight::start();
