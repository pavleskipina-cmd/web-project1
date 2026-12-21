<?php
require_once __DIR__ . '/../../utils/exceptions.php';
require_once __DIR__ . '/../../utils/validator.php';
require_once __DIR__ . '/../../utils/Logger.php';
require_once __DIR__ . '/../../config/config.php';

class RecipeService
{
    protected $base_url;
    protected $api_key;
    protected $timeout;

    public function __construct($base_url = null, $api_key = null, $timeout = 8)
    {
        $this->base_url = rtrim((string) ($base_url ?: Config::EXTERNAL_RECIPE_API_BASE_URL()), '/');
        $this->api_key = (string) ($api_key ?? Config::EXTERNAL_RECIPE_API_KEY());
        $this->timeout = (int) $timeout;
    }

    public function search($term = 'chicken', $limit = 10)
    {
        $term = trim((string) $term);
        if ($term === '') {
            $term = 'chicken';
        }

        Validator::integer($limit, 'limit', 1, 20);
        $limit = (int) $limit;

        $url = $this->buildSearchUrl($term);
        $headers = [
            'Accept: application/json'
        ];

        if (!function_exists('curl_init')) {
            Logger::error('RecipeService: cURL is unavailable.');
            throw new ExternalServiceException(
                'The recipe service is temporarily unavailable. Please try again later.'
            );
        }

        Logger::info('TheMealDB recipe search request started.');
        $curl = curl_init($url);
        curl_setopt_array($curl, [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_CONNECTTIMEOUT => 5,
            CURLOPT_TIMEOUT => $this->timeout,
            CURLOPT_HTTPHEADER => $headers,
            CURLOPT_FOLLOWLOCATION => false
        ]);

        $body = curl_exec($curl);
        $curl_error = curl_error($curl);
        $http_status = (int) curl_getinfo($curl, CURLINFO_HTTP_CODE);
        curl_close($curl);

        if ($body === false || $curl_error !== '') {
            Logger::error('TheMealDB recipe search request failed.');
            throw new ExternalServiceException(
                'The recipe service is temporarily unavailable. Please try again later.'
            );
        }

        if ($http_status < 200 || $http_status >= 300) {
            Logger::error('TheMealDB returned HTTP ' . $http_status . '.');
            throw new ExternalServiceException(
                'The recipe service is temporarily unavailable. Please try again later.'
            );
        }

        $payload = json_decode((string) $body, true);
        if (json_last_error() !== JSON_ERROR_NONE || !is_array($payload) || !array_key_exists('meals', $payload)) {
            Logger::error('TheMealDB returned an invalid response.');
            throw new ExternalServiceException(
                'The recipe service is temporarily unavailable. Please try again later.'
            );
        }

        if ($payload['meals'] === null) {
            Logger::info('TheMealDB recipe search request succeeded (HTTP ' . $http_status . ').');
            return [];
        }

        if (!is_array($payload['meals'])) {
            Logger::error('TheMealDB returned an invalid meals payload.');
            throw new ExternalServiceException(
                'The recipe service is temporarily unavailable. Please try again later.'
            );
        }

        Logger::info('TheMealDB recipe search request succeeded (HTTP ' . $http_status . ').');
        $recipes = [];
        foreach (array_slice($payload['meals'], 0, $limit) as $meal) {
            if (!is_array($meal)) {
                continue;
            }
            $recipes[] = $this->normalizeMeal($meal);
        }
        return $recipes;
    }

    protected function buildSearchUrl($term)
    {
        $base_url = $this->base_url;
        if ($this->api_key !== '') {
            if (preg_match('~/(v[0-9]+)(?:/[^/]+)?$~', $base_url, $version)) {
                $base_url = substr($base_url, 0, -strlen($version[0]))
                    . '/' . $version[1] . '/' . rawurlencode($this->api_key);
            } else {
                $base_url .= '/' . rawurlencode($this->api_key);
            }
        }

        return $base_url . '/search.php?s=' . rawurlencode($term);
    }

    protected function normalizeMeal($meal)
    {
        $ingredients = [];
        for ($i = 1; $i <= 20; $i++) {
            $ingredient = trim((string) ($meal['strIngredient' . $i] ?? ''));
            $measure = trim((string) ($meal['strMeasure' . $i] ?? ''));
            if ($ingredient !== '') {
                $ingredients[] = [
                    'name' => $ingredient,
                    'measure' => $measure
                ];
            }
        }

        return [
            'id' => (string) ($meal['idMeal'] ?? ''),
            'name' => (string) ($meal['strMeal'] ?? ''),
            'category' => (string) ($meal['strCategory'] ?? ''),
            'area' => (string) ($meal['strArea'] ?? ''),
            'instructions' => (string) ($meal['strInstructions'] ?? ''),
            'image' => (string) ($meal['strMealThumb'] ?? ''),
            'source' => (string) ($meal['strSource'] ?? ''),
            'youtube' => (string) ($meal['strYoutube'] ?? ''),
            'ingredients' => $ingredients
        ];
    }
}
