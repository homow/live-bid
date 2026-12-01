
<?php
/**
 * Plugin Name: Live Bid API Gate
 * Description: Only NestJS (shared secret) or a logged-in admin may call GraphQL and REST API.
 */

if (!defined('ABSPATH')) {
    exit;
}

/**
 * Check whether the current request is allowed.
 */
function livebid_api_request_allowed(): bool
{
    // Allow logged-in administrators.
    if (is_user_logged_in() && current_user_can('manage_options')) {
        return true;
    }

    $secret = (string) getenv('LIVEBID_API_SECRET');
    $sent   = (string) ($_SERVER['HTTP_X_LIVEBID_SECRET'] ?? '');

    if ($secret === '' || $sent === '') {
        return false;
    }

    if (!hash_equals($secret, $sent)) {
        return false;
    }

    // Trust forwarded visitor IP only after authenticating NestJS.
    $ip = trim((string) ($_SERVER['HTTP_X_LIVEBID_CLIENT_IP'] ?? ''));

    if (filter_var($ip, FILTER_VALIDATE_IP)) {
        $_SERVER['REMOTE_ADDR'] = $ip;
    }

    $agent = trim((string) ($_SERVER['HTTP_X_LIVEBID_CLIENT_USER_AGENT'] ?? ''));

    if ($agent !== '') {
        $_SERVER['HTTP_USER_AGENT'] = substr($agent, 0, 254);
    }

    return true;
}

/**
 * Protect GraphQL requests.
 */
add_action('graphql_process_http_request', function () {
    if (livebid_api_request_allowed()) {
        return;
    }

    status_header(403);
    header('Content-Type: application/json; charset=utf-8');

    echo wp_json_encode([
        'errors' => [
            ['message' => 'Forbidden']
        ]
    ]);

    exit;
});

/**
 * Protect REST API requests.
 */
add_filter('rest_authentication_errors', function ($result) {
    // Preserve an existing authentication error.
    if (is_wp_error($result)) {
        return $result;
    }

    if (livebid_api_request_allowed()) {
        return $result;
    }

    return new WP_Error(
        'livebid_forbidden',
        'Forbidden',
        ['status' => 403]
    );
});
