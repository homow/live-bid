
<?php
/**
 * Plugin Name: Live Bid Users
 * Description: Stores local profile replicas of Live Bid users for WordPress comments.
 */

if (!defined('ABSPATH')) {
    exit;
}

define('LIVEBID_USERS_DB_VERSION', '1.1.0');

/**
 * Create or upgrade the Live Bid users table.
 */
function livebid_users_install_table(): void
{
    global $wpdb;

    $table_name = $wpdb->prefix . 'livebid_users';

    if (get_option('livebid_users_db_version') === LIVEBID_USERS_DB_VERSION) {
        return;
    }

    require_once ABSPATH . 'wp-admin/includes/upgrade.php';

    $charset_collate = $wpdb->get_charset_collate();

    $sql = "CREATE TABLE {$table_name} (
        id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
        livebid_user_id char(36) NOT NULL,
        display_name varchar(191) NOT NULL DEFAULT '',
        role varchar(16) NOT NULL DEFAULT 'USER',
        avatar_url text DEFAULT NULL,
        created_at datetime NOT NULL,
        updated_at datetime NOT NULL,
        PRIMARY KEY  (id),
        UNIQUE KEY livebid_user_id (livebid_user_id)
    ) {$charset_collate};";

    dbDelta($sql);

    update_option('livebid_users_db_version', LIVEBID_USERS_DB_VERSION, false);
}

add_action('plugins_loaded', 'livebid_users_install_table', 20);

/**
 * Validate a UUIDv7 identifier.
 */
function livebid_users_validate_uuid($value): bool
{
    return is_string($value)
        && preg_match(
            '/^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i',
            $value
        ) === 1;
}

/**
 * Validate a Live Bid role.
 */
function livebid_users_validate_role($value): bool
{
    return is_string($value)
        && in_array($value, ['USER', 'ADMIN', 'OWNER'], true);
}

/**
 * Register Live Bid user REST endpoint.
 */
function livebid_users_register_routes(): void
{
    register_rest_route('livebid/v1', '/users', [
        'methods' => WP_REST_Server::CREATABLE,
        'callback' => 'livebid_users_upsert',
        'permission_callback' => 'livebid_api_request_allowed',
        'args' => [
            'livebid_user_id' => [
                'required' => true,
                'type' => 'string',
                'validate_callback' => 'livebid_users_validate_uuid',
            ],
            'display_name' => [
                'required' => true,
                'type' => 'string',
                'validate_callback' => static function ($value): bool {
                    return is_string($value)
                        && trim($value) !== ''
                        && mb_strlen(trim($value)) <= 191;
                },
            ],
            'role' => [
                'required' => false,
                'type' => 'string',
                'default' => 'USER',
                'sanitize_callback' => 'strtoupper',
                'validate_callback' => 'livebid_users_validate_role',
            ],
            'avatar_url' => [
                'required' => false,
                'type' => ['string', 'null'],
                'default' => null,
                'sanitize_callback' => static function ($value) {
                    return $value === null || $value === ''
                        ? null
                        : esc_url_raw($value);
                },
                'validate_callback' => static function ($value): bool {
                    return $value === null
                        || $value === ''
                        || (
                            is_string($value)
                            && filter_var($value, FILTER_VALIDATE_URL)
                        );
                },
            ],
        ],
    ]);
}

add_action('rest_api_init', 'livebid_users_register_routes');

/**
 * Create or update a Live Bid user profile through REST.
 */
function livebid_users_upsert(WP_REST_Request $request): WP_REST_Response|WP_Error
{
    global $wpdb;

    $table_name = $wpdb->prefix . 'livebid_users';

    $user_id = strtolower($request->get_param('livebid_user_id'));
    $display_name = trim($request->get_param('display_name'));
    $role = strtoupper($request->get_param('role') ?: 'USER');
    $avatar_url = $request->get_param('avatar_url');

    $now = current_time('mysql', true);

    $sql = $wpdb->prepare(
        "INSERT INTO {$table_name}
            (livebid_user_id, display_name, role, avatar_url, created_at, updated_at)
         VALUES (%s, %s, %s, %s, %s, %s)
         ON DUPLICATE KEY UPDATE
            updated_at = IF(
                NOT (display_name <=> VALUES(display_name))
                OR NOT (role <=> VALUES(role))
                OR NOT (avatar_url <=> VALUES(avatar_url)),
                VALUES(updated_at),
                updated_at
            ),
            display_name = VALUES(display_name),
            role = VALUES(role),
            avatar_url = VALUES(avatar_url)",
        $user_id,
        $display_name,
        $role,
        $avatar_url,
        $now,
        $now
    );

    $result = $wpdb->query($sql);

    if ($result === false) {
        return new WP_Error(
            'livebid_user_upsert_failed',
            'Failed to save the Live Bid user.',
            ['status' => 500]
        );
    }

    $user = $wpdb->get_row(
        $wpdb->prepare(
            "SELECT livebid_user_id, display_name, role, avatar_url, created_at, updated_at
             FROM {$table_name}
             WHERE livebid_user_id = %s",
            $user_id
        ),
        ARRAY_A
    );

    if (!$user) {
        return new WP_Error(
            'livebid_user_not_found',
            'The Live Bid user could not be retrieved after saving.',
            ['status' => 500]
        );
    }

    return new WP_REST_Response([
        'success' => true,
        'user' => $user,
    ], 200);
}

/**
 * Expose Live Bid author data in WordPress comment REST responses.
 */
function livebid_users_register_comment_author_field(): void
{
    register_rest_field('comment', 'livebid_author', [
        'get_callback' => 'livebid_users_get_comment_author',
        'schema' => [
            'description' => 'Live Bid author profile.',
            'type' => ['object', 'null'],
            'context' => ['view', 'edit'],
            'properties' => [
                'livebid_user_id' => [
                    'type' => 'string',
                ],
                'display_name' => [
                    'type' => 'string',
                ],
                'avatar_url' => [
                    'type' => ['string', 'null'],
                ],
                'role' => [
                    'type' => 'string',
                ],
            ],
        ],
    ]);
}

add_action('rest_api_init', 'livebid_users_register_comment_author_field');

/**
 * Retrieve the Live Bid author profile for a comment.
 */
function livebid_users_get_comment_author(array $comment): ?array
{
    global $wpdb;

    $comment_id = (int) ($comment['id'] ?? 0);

    if ($comment_id <= 0) {
        return null;
    }

    $livebid_user_id = get_comment_meta(
        $comment_id,
        '_livebid_user_id',
        true
    );

    if (!is_string($livebid_user_id) || $livebid_user_id === '') {
        return null;
    }

    $table_name = $wpdb->prefix . 'livebid_users';

    $user = $wpdb->get_row(
        $wpdb->prepare(
            "SELECT livebid_user_id, display_name, avatar_url, role
             FROM {$table_name}
             WHERE livebid_user_id = %s
             LIMIT 1",
            $livebid_user_id
        ),
        ARRAY_A
    );

    return $user ?: null;
}

/**
 * Register additional createComment input fields.
 */
function livebid_users_register_graphql_comment_fields(): void
{
    register_graphql_field('CreateCommentInput', 'livebidUserId', [
        'type' => ['non_null' => 'String'],
        'description' => 'Live Bid user UUIDv7.',
    ]);

    register_graphql_field('CreateCommentInput', 'displayName', [
        'type' => ['non_null' => 'String'],
        'description' => 'Live Bid user display name.',
    ]);

    register_graphql_field('CreateCommentInput', 'role', [
        'type' => ['non_null' => 'String'],
        'description' => 'Live Bid user role.',
    ]);
}

add_action('graphql_register_types', 'livebid_users_register_graphql_comment_fields');

/**
 * Validate Live Bid fields before inserting the comment.
 */
function livebid_users_validate_graphql_comment(
    array $comment_args,
    array $input,
    string $mutation_name
): array {
    if ($mutation_name !== 'createComment') {
        return $comment_args;
    }

    $user_id = strtolower(trim((string) ($input['livebidUserId'] ?? '')));
    $display_name = trim((string) ($input['displayName'] ?? ''));
    $role = strtoupper(trim((string) ($input['role'] ?? '')));

    if (!livebid_users_validate_uuid($user_id)) {
        throw new \GraphQL\Error\UserError('Invalid Live Bid user ID.');
    }

    if ($display_name === '' || mb_strlen($display_name) > 191) {
        throw new \GraphQL\Error\UserError('Invalid Live Bid display name.');
    }

    if (!livebid_users_validate_role($role)) {
        throw new \GraphQL\Error\UserError('Invalid Live Bid user role.');
    }

    return $comment_args;
}

add_filter(
    'graphql_comment_insert_post_args',
    'livebid_users_validate_graphql_comment',
    10,
    3
);

/**
 * Create the local user profile if missing and attach it to the comment.
 *
 * Existing profiles are intentionally never updated.
 */
function livebid_users_attach_graphql_comment_author(
    int $comment_id,
    array $input,
    string $mutation_name
): void {
    global $wpdb;

    if ($mutation_name !== 'createComment' || $comment_id <= 0) {
        return;
    }

    $user_id = strtolower(trim((string) ($input['livebidUserId'] ?? '')));
    $display_name = trim((string) ($input['displayName'] ?? ''));
    $role = strtoupper(trim((string) ($input['role'] ?? '')));

    if (
        !livebid_users_validate_uuid($user_id)
        || $display_name === ''
        || mb_strlen($display_name) > 191
        || !livebid_users_validate_role($role)
    ) {
        return;
    }

    $table_name = $wpdb->prefix . 'livebid_users';
    $now = current_time('mysql', true);

    // Insert only if this Live Bid user does not already exist.
    // The unique key and INSERT IGNORE also protect against concurrent requests.
    $result = $wpdb->query(
        $wpdb->prepare(
            "INSERT IGNORE INTO {$table_name}
                (livebid_user_id, display_name, role, avatar_url, created_at, updated_at)
             VALUES (%s, %s, %s, NULL, %s, %s)",
            $user_id,
            $display_name,
            $role,
            $now,
            $now
        )
    );

    if ($result === false) {
        error_log(
            'Live Bid: Failed to create comment author profile: ' . $wpdb->last_error
        );
        return;
    }

    // Associate the comment with the Live Bid user.
    update_comment_meta($comment_id, '_livebid_user_id', $user_id);

    // These values are populated by the API gate after shared-secret validation.
    $ip = trim((string) ($_SERVER['REMOTE_ADDR'] ?? ''));

    if (filter_var($ip, FILTER_VALIDATE_IP)) {
        update_comment_meta($comment_id, '_livebid_client_ip', $ip);
    }

    $user_agent = trim((string) ($_SERVER['HTTP_USER_AGENT'] ?? ''));

    if ($user_agent !== '') {
        update_comment_meta(
            $comment_id,
            '_livebid_client_user_agent',
            substr($user_agent, 0, 254)
        );
    }
}

add_action(
    'graphql_comment_object_mutation_update_additional_data',
    'livebid_users_attach_graphql_comment_author',
    10,
    3
);
