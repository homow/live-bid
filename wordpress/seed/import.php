
<?php

/**
 * LiveBid WordPress Seed Importer.
 *
 * Run through:
 * wp eval-file /path/to/import.php
 */

if (!defined('ABSPATH') || !defined('WP_CLI')) {
    exit("This importer must run through WP-CLI.\n");
}

$seedDir = getenv('LIVEBID_SEED_DIR') ?: '/opt/livebid/seed';

$postsFile = $seedDir . '/posts.xml';
$attachmentsFile = $seedDir . '/attachments.xml';
$uploadsSource = $seedDir . '/uploads';
$commentsFile = $seedDir . '/comments.json';

function lb_fail(string $message): void
{
    WP_CLI::error($message);
}

function lb_wp_value(SimpleXMLElement $item, string $name): string
{
    $wp = $item->children('wp', true);

    return isset($wp->{$name}) ? (string) $wp->{$name} : '';
}

function lb_content_value(SimpleXMLElement $item): string
{
    $content = $item->children('content', true);

    return isset($content->encoded) ? (string) $content->encoded : '';
}

function lb_excerpt_value(SimpleXMLElement $item): string
{
    $excerpt = $item->children('excerpt', true);

    return isset($excerpt->encoded) ? (string) $excerpt->encoded : '';
}

function lb_load_items(string $file): array
{
    if (!is_file($file)) {
        lb_fail("Seed file not found: {$file}");
    }

    $xml = simplexml_load_file($file);

    if (!$xml || !isset($xml->channel)) {
        lb_fail("Invalid WXR file: {$file}");
    }

    $items = [];

    foreach ($xml->channel->item as $item) {
        $items[] = $item;
    }

    return [
        'channel' => $xml->channel,
        'items' => $items,
    ];
}

function lb_copy_directory(string $source, string $destination): void
{
    if (!is_dir($source)) {
        lb_fail("Uploads seed directory not found: {$source}");
    }

    if (!is_dir($destination) && !wp_mkdir_p($destination)) {
        lb_fail("Cannot create uploads directory: {$destination}");
    }

    $iterator = new RecursiveIteratorIterator(
        new RecursiveDirectoryIterator(
            $source,
            FilesystemIterator::SKIP_DOTS
        ),
        RecursiveIteratorIterator::SELF_FIRST
    );

    foreach ($iterator as $entry) {
        $target = $destination . '/' .
            substr($entry->getPathname(), strlen($source) + 1);

        if ($entry->isDir()) {
            if (!is_dir($target) && !wp_mkdir_p($target)) {
                lb_fail("Cannot create directory: {$target}");
            }

            continue;
        }

        if (!is_dir(dirname($target)) && !wp_mkdir_p(dirname($target))) {
            lb_fail("Cannot create directory: " . dirname($target));
        }

        if (!file_exists($target) && !copy($entry->getPathname(), $target)) {
            lb_fail("Cannot copy file: {$target}");
        }
    }
}

function lb_author_id(): int
{
    $users = get_users([
        'role' => 'administrator',
        'number' => 1,
        'fields' => 'ID',
    ]);

    if (!$users) {
        lb_fail('No administrator user exists in the destination WordPress.');
    }

    return (int) $users[0];
}

function lb_insert_record(array $postData, int $sourceId): int
{
    $existing = get_post($sourceId);

    if ($existing) {
        if (
            $existing->post_type !== $postData['post_type'] ||
            $existing->post_title !== $postData['post_title'] ||
            $existing->post_name !== $postData['post_name']
        ) {
            lb_fail(
                "ID collision: source ID {$sourceId} is already used by another record."
            );
        }

        $postData['ID'] = $sourceId;
    } else {
        $postData['import_id'] = $sourceId;
    }

    $result = wp_insert_post($postData, true);

    if (is_wp_error($result)) {
        lb_fail("Cannot import ID {$sourceId}: " . $result->get_error_message());
    }

    return (int) $result;
}

function lb_import_terms(SimpleXMLElement $item, int $postId): void
{
    $termsByTaxonomy = [];

    foreach ($item->category as $category) {
        $taxonomy = (string) $category['domain'];
        $slug = (string) $category['nicename'];
        $name = trim((string) $category);

        if (!$taxonomy || !$slug || !$name) {
            continue;
        }

        if (!taxonomy_exists($taxonomy)) {
            lb_fail("Unknown taxonomy: {$taxonomy}");
        }

        $existing = term_exists($slug, $taxonomy);

        if ($existing) {
            $termId = is_array($existing)
                ? (int) $existing['term_id']
                : (int) $existing;
        } else {
            $created = wp_insert_term($name, $taxonomy, [
                'slug' => $slug,
            ]);

            if (is_wp_error($created)) {
                lb_fail(
                    "Cannot create term {$name}: " .
                    $created->get_error_message()
                );
            }

            $termId = (int) $created['term_id'];
        }

        $termsByTaxonomy[$taxonomy][] = $termId;
    }

    foreach ($termsByTaxonomy as $taxonomy => $termIds) {
        $result = wp_set_object_terms(
            $postId,
            array_unique($termIds),
            $taxonomy,
            false
        );

        if (is_wp_error($result)) {
            lb_fail(
                "Cannot assign {$taxonomy} terms to post {$postId}: " .
                $result->get_error_message()
            );
        }
    }
}

function lb_import_meta(SimpleXMLElement $item, int $postId, int $authorId): void
{
    $wp = $item->children('wp', true);

    foreach ($wp->postmeta as $meta) {
        $key = (string) $meta->meta_key;
        $rawValue = (string) $meta->meta_value;

        if ($key === '') {
            continue;
        }

        $value = maybe_unserialize($rawValue);

        if ($key === '_edit_last') {
            $value = $authorId;
        }

        if ($key === '_wp_attached_file') {
            $upload = wp_upload_dir();
            $absolutePath = trailingslashit($upload['basedir']) . ltrim($value, '/');

            if (!is_file($absolutePath)) {
                lb_fail("Attachment file is missing: {$absolutePath}");
            }

            update_attached_file($postId, $absolutePath);
            continue;
        }

        if ($key === '_wp_attachment_metadata') {
            wp_update_attachment_metadata($postId, $value);
            continue;
        }

        update_post_meta($postId, $key, $value);
    }
}

function lb_import_comments(string $file, int $postId): int
{
    if (!is_file($file)) {
        lb_fail("Comments file not found: {$file}");
    }

    $raw = file_get_contents($file);
    $data = json_decode($raw, true);

    if (!is_array($data) || !isset($data['comments']) || !is_array($data['comments'])) {
        lb_fail("Invalid comments JSON: {$file}");
    }

    if ((int) ($data['post_id'] ?? 0) !== $postId) {
        lb_fail(
            "Comments post_id mismatch: expected {$postId}, got " .
            (int) ($data['post_id'] ?? 0)
        );
    }

    $keyToId = [];
    $imported = 0;

    foreach ($data['comments'] as $c) {
        $key = (string) ($c['key'] ?? '');
        if ($key === '') {
            lb_fail('Comment entry without key.');
        }

        $existing = get_comments([
            'post_id' => $postId,
            'number' => 1,
            'status' => 'all',
            'meta_query' => [
                [
                    'key' => '_livebid_seed_key',
                    'value' => $key,
                    'compare' => '=',
                ],
            ],
        ]);

        if (!empty($existing)) {
            $keyToId[$key] = (int) $existing[0]->comment_ID;
            continue;
        }

        $parentKey = (string) ($c['parent'] ?? '');
        $parentId = 0;
        if ($parentKey !== '') {
            if (!isset($keyToId[$parentKey])) {
                lb_fail("Comment {$key} references unknown parent {$parentKey}.");
            }
            $parentId = $keyToId[$parentKey];
        }

        $commentData = [
            'comment_post_ID' => $postId,
            'comment_author' => (string) ($c['author'] ?? ''),
            'comment_author_email' => (string) ($c['email'] ?? ''),
            'comment_content' => (string) ($c['content'] ?? ''),
            'comment_date' => (string) ($c['date'] ?? current_time('mysql')),
            'comment_date_gmt' => get_gmt_from_date((string) ($c['date'] ?? current_time('mysql'))),
            'comment_approved' => 1,
            'comment_parent' => $parentId,
        ];

        $commentId = wp_insert_comment($commentData);

        if (!$commentId) {
            lb_fail("Cannot insert comment {$key}.");
        }

        add_comment_meta($commentId, '_livebid_seed_key', $key, true);
        $keyToId[$key] = (int) $commentId;
        $imported++;
    }

    return $imported;
}

/* ---------------------------------------------------------
 * Validate seed files.
 * ------------------------------------------------------ */

if (!function_exists('simplexml_load_file')) {
    lb_fail('PHP SimpleXML extension is required.');
}

$posts = lb_load_items($postsFile);
$attachments = lb_load_items($attachmentsFile);

if (count($posts['items']) !== 26) {
    lb_fail("Expected 26 seed posts, found " . count($posts['items']));
}

if (count($attachments['items']) !== 2) {
    lb_fail("Expected 2 seed attachments, found " . count($attachments['items']));
}

$authorId = lb_author_id();

$upload = wp_upload_dir();

if (!empty($upload['error'])) {
    lb_fail($upload['error']);
}

/* ---------------------------------------------------------
 * Copy original uploads and generated image sizes.
 * ------------------------------------------------------ */

lb_copy_directory(
    $uploadsSource,
    $upload['basedir']
);

WP_CLI::log('Uploads copied.');

/* ---------------------------------------------------------
 * Import posts first, preserving their original IDs.
 * ------------------------------------------------------ */

$oldBaseUrl = rtrim(
    lb_wp_value($posts['channel'], 'base_blog_url'),
    '/'
);

$newBaseUrl = rtrim(home_url(), '/');

foreach ($posts['items'] as $item) {
    $sourceId = (int) lb_wp_value($item, 'post_id');

    $content = lb_content_value($item);

    if ($oldBaseUrl !== '') {
        $content = str_replace($oldBaseUrl, $newBaseUrl, $content);
    }

    $postData = [
        'post_type' => lb_wp_value($item, 'post_type'),
        'post_status' => lb_wp_value($item, 'status'),
        'post_title' => (string) $item->title,
        'post_name' => lb_wp_value($item, 'post_name'),
        'post_content' => $content,
        'post_excerpt' => lb_excerpt_value($item),
        'post_date' => lb_wp_value($item, 'post_date'),
        'post_date_gmt' => lb_wp_value($item, 'post_date_gmt'),
        'post_author' => $authorId,
        'comment_status' => lb_wp_value($item, 'comment_status'),
        'ping_status' => lb_wp_value($item, 'ping_status'),
        'post_parent' => (int) lb_wp_value($item, 'post_parent'),
        'menu_order' => (int) lb_wp_value($item, 'menu_order'),
    ];

    $insertedId = lb_insert_record($postData, $sourceId);

    if ($insertedId !== $sourceId) {
        lb_fail("Post ID mismatch: expected {$sourceId}, got {$insertedId}.");
    }

    lb_import_terms($item, $insertedId);
    lb_import_meta($item, $insertedId, $authorId);

    if (lb_wp_value($item, 'is_sticky') === '1') {
        stick_post($sourceId);
    }

    WP_CLI::log("Imported post ID {$sourceId}");
}

$commentsImported = lb_import_comments($commentsFile, 5);
WP_CLI::log("Imported comments: {$commentsImported}");

/* ---------------------------------------------------------
 * Import attachments after their parent posts.
 * ------------------------------------------------------ */

foreach ($attachments['items'] as $item) {
    $sourceId = (int) lb_wp_value($item, 'post_id');

    $relativeFile = '';

    foreach ($item->children('wp', true)->postmeta as $meta) {
        if ((string) $meta->meta_key === '_wp_attached_file') {
            $relativeFile = (string) $meta->meta_value;
            break;
        }
    }

    if ($relativeFile === '') {
        lb_fail("Attachment {$sourceId} has no attached file metadata.");
    }

    $absoluteFile = trailingslashit($upload['basedir']) .
        ltrim($relativeFile, '/');

    if (!is_file($absoluteFile)) {
        lb_fail("Attachment file does not exist: {$absoluteFile}");
    }

    $guid = (string) $item->guid;

    if ($oldBaseUrl !== '') {
        $guid = str_replace($oldBaseUrl, $newBaseUrl, $guid);
    }

    $fileType = wp_check_filetype($absoluteFile);
    $mimeType = (string) lb_wp_value($item, 'post_mime_type');

    if ($mimeType === '' && !empty($fileType['type'])) {
        $mimeType = $fileType['type'];
    }

    $postData = [
        'post_type' => 'attachment',
        'post_status' => lb_wp_value($item, 'status'),
        'post_title' => (string) $item->title,
        'post_name' => lb_wp_value($item, 'post_name'),
        'post_content' => lb_content_value($item),
        'post_excerpt' => lb_excerpt_value($item),
        'post_date' => lb_wp_value($item, 'post_date'),
        'post_date_gmt' => lb_wp_value($item, 'post_date_gmt'),
        'post_author' => $authorId,
        'post_parent' => (int) lb_wp_value($item, 'post_parent'),
        'menu_order' => (int) lb_wp_value($item, 'menu_order'),
        'post_mime_type' => $mimeType,
        'guid' => $guid,
    ];

    $existing = get_post($sourceId);

    if ($existing) {
        if (
            $existing->post_type !== 'attachment' ||
            $existing->post_title !== $postData['post_title'] ||
            $existing->post_name !== $postData['post_name']
        ) {
            lb_fail("ID collision: attachment ID {$sourceId} is already used.");
        }

        $postData['ID'] = $sourceId;
    } else {
        $postData['import_id'] = $sourceId;
    }

    $result = wp_insert_attachment(
        $postData,
        $absoluteFile,
        (int) $postData['post_parent'],
        true
    );

    if (is_wp_error($result)) {
        lb_fail("Cannot import attachment {$sourceId}: " . $result->get_error_message());
    }

    if ((int) $result !== $sourceId) {
        lb_fail(
            "Attachment ID mismatch: expected {$sourceId}, got {$result}."
        );
    }

    lb_import_meta($item, (int) $result, $authorId);

    $metadata = wp_get_attachment_metadata((int) $result);

    if (!is_array($metadata) || empty($metadata['width']) || empty($metadata['height'])) {
        $generatedMetadata = wp_generate_attachment_metadata(
            (int) $result,
            $absoluteFile
        );

        if (is_wp_error($generatedMetadata) || !is_array($generatedMetadata)) {
            lb_fail("Cannot generate attachment metadata for ID {$sourceId}.");
        }

        wp_update_attachment_metadata((int) $result, $generatedMetadata);
    }

    WP_CLI::log("Imported attachment ID {$sourceId}");
}

/* ---------------------------------------------------------
 * Verify imported records and featured image references.
 * ------------------------------------------------------ */

foreach ($posts['items'] as $item) {
    $postId = (int) lb_wp_value($item, 'post_id');
    $post = get_post($postId);

    if (!$post || $post->post_type !== 'post') {
        lb_fail("Post verification failed for ID {$postId}");
    }

    $thumbnailId = (int) get_post_meta($postId, '_thumbnail_id', true);

    if ($thumbnailId && !get_post($thumbnailId)) {
        lb_fail(
            "Featured image reference {$thumbnailId} is missing on post {$postId}"
        );
    }
}

foreach ($attachments['items'] as $item) {
    $attachmentId = (int) lb_wp_value($item, 'post_id');

    if (!get_post($attachmentId) || get_post_type($attachmentId) !== 'attachment') {
        lb_fail("Attachment verification failed for ID {$attachmentId}");
    }

    if (!get_attached_file($attachmentId)) {
        lb_fail("Attachment file reference missing for ID {$attachmentId}");
    }
}

WP_CLI::success(
    'Seed import completed: ' .
    count($posts['items']) . ' posts, ' .
    count($attachments['items']) . ' attachments, ' .
    $commentsImported . ' new comments.'
);

