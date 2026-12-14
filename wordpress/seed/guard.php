<?php

if (!defined('ABSPATH') || !defined('WP_CLI')) {
    exit("This guard must run through WP-CLI.\n");
}

global $wpdb;

$systemPostTypes = [
    'revision',
    'nav_menu_item',
    'custom_css',
    'customize_changeset',
    'oembed_cache',
    'user_request',
    'wp_block',
    'wp_template',
    'wp_template_part',
    'wp_navigation',
    'wp_global_styles',
    'wp_font_family',
    'wp_font_face',
];

$placeholders = implode(
    ',',
    array_fill(0, count($systemPostTypes), '%s')
);

$sql = $wpdb->prepare(
    "SELECT ID, post_type, post_title
     FROM {$wpdb->posts}
     WHERE post_status <> %s
       AND post_type NOT IN ({$placeholders})
     ORDER BY ID",
    array_merge(['auto-draft'], $systemPostTypes)
);

$records = $wpdb->get_results($sql);

$allowed = [
    1 => ['post', 'Hello world!'],
    2 => ['page', 'Sample Page'],
];

$privacyPageId = (int) get_option('wp_page_for_privacy_policy');

if ($privacyPageId > 0) {
    $allowed[$privacyPageId] = ['page', 'Privacy Policy'];
}

$foundDefaults = [];

foreach ($records as $record) {
    $id = (int) $record->ID;

    if (
        !isset($allowed[$id]) ||
        $allowed[$id][0] !== $record->post_type ||
        $allowed[$id][1] !== $record->post_title
    ) {
        WP_CLI::error(
            "Database is not fresh. Unexpected record: " .
            "ID={$id}, type={$record->post_type}, " .
            "title={$record->post_title}. Refusing seed import."
        );
    }

    $foundDefaults[$id] = true;
}

if (empty($foundDefaults[1]) || empty($foundDefaults[2])) {
    WP_CLI::error(
        'Expected fresh WordPress default records were not found. ' .
        'Refusing seed import.'
    );
}

WP_CLI::success('Fresh WordPress database verified.');
