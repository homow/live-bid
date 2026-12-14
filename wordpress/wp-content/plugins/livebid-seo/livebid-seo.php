<?php
/**
 * Plugin Name: LiveBid SEO
 * Description: Custom SEO metadata management for LiveBid posts.
 * Version: 1.0.0
 * Author: LiveBid
 */

if (!defined('ABSPATH')) {
    exit;
}

final class LiveBid_SEO
{
    public function __construct()
    {
        add_action('add_meta_boxes', [$this, 'register_meta_box']);
        add_action('save_post_post', [$this, 'save_post']);
        add_action('graphql_register_types', [$this, 'register_graphql_fields']);
        add_action('save_post_post', [$this, 'save_reading_time'], 20, 3);
        add_action('plugins_loaded', [$this, 'register_meta']);
    }

    public function register_meta(): void
    {
        $fields = [
            '_livebid_seo_title' => ['SEO title', 'sanitize_text_field'],
            '_livebid_seo_description' => ['SEO meta description', 'sanitize_textarea_field'],
            '_livebid_focus_keyword' => ['Primary SEO keyword', 'sanitize_text_field'],
            '_livebid_canonical_url' => ['Canonical URL', 'esc_url_raw'],
            '_livebid_robots_index' => ['Allow search engine indexing (0 or 1)', fn ($v) => in_array((string) $v, ['0', '1'], true) ? (string) $v : '1'],
            '_livebid_robots_follow' => ['Allow search engines to follow links (0 or 1)', fn ($v) => in_array((string) $v, ['0', '1'], true) ? (string) $v : '1'],
        ];

        foreach ($fields as $key => [$description, $sanitize]) {
            register_post_meta('post', $key, [
                'type' => 'string',
                'single' => true,
                'default' => '1',
                'description' => $description,
                'sanitize_callback' => $sanitize,
                'auth_callback' => fn ($allowed, $meta_key, $post_id) => current_user_can('edit_post', $post_id),
                'show_in_rest' => true,
            ]);
        }
    }

    public function register_meta_box(): void
    {
        add_meta_box(
            'livebid-seo',
            'LiveBid SEO',
            [$this, 'render_meta_box'],
            'post',
            'normal',
            'high'
        );
    }

    public function render_meta_box(\WP_Post $post): void
    {
        wp_nonce_field('livebid_seo_save', 'livebid_seo_nonce');

        $seo_title = get_post_meta($post->ID, '_livebid_seo_title', true);
        $seo_description = get_post_meta($post->ID, '_livebid_seo_description', true);
        $focus_keyword = get_post_meta($post->ID, '_livebid_focus_keyword', true);
        $canonical_url = get_post_meta($post->ID, '_livebid_canonical_url', true);
        $robots_index = get_post_meta($post->ID, '_livebid_robots_index', true);
        $robots_follow = get_post_meta($post->ID, '_livebid_robots_follow', true);

        $robots_index = $robots_index === '' ? '1' : $robots_index;
        $robots_follow = $robots_follow === '' ? '1' : $robots_follow;
        ?>

        <p>
            <label for="livebid_seo_title">
                <strong>SEO Title (تایتل سئو)</strong>
            </label>
            <input
                type="text"
                id="livebid_seo_title"
                name="livebid_seo_title"
                value="<?php echo esc_attr($seo_title); ?>"
                class="widefat"
            >
        </p>

        <p>
            <label for="livebid_seo_description">
                <strong>Meta Description (توضیحات متا)</strong>
            </label>
            <textarea
                id="livebid_seo_description"
                name="livebid_seo_description"
                rows="4"
                class="widefat"
            ><?php echo esc_textarea($seo_description); ?></textarea>
        </p>

        <p>
            <label for="livebid_focus_keyword">
                <strong>Focus Keyword (کلمه کلیدی اصلی)</strong>
            </label>
            <input
                type="text"
                id="livebid_focus_keyword"
                name="livebid_focus_keyword"
                value="<?php echo esc_attr($focus_keyword); ?>"
                class="widefat"
            >
        </p>

        <p>
            <label for="livebid_canonical_url">
                <strong>Canonical URL (آدرس اصلی محتوا)</strong>
            </label>
            <input
                type="url"
                id="livebid_canonical_url"
                name="livebid_canonical_url"
                value="<?php echo esc_attr($canonical_url); ?>"
                class="widefat"
            >
        </p>

        <p>
            <label for="livebid_robots_index">
                <strong>Robots Index</strong>
            </label>
            <select
                id="livebid_robots_index"
                name="livebid_robots_index"
                class="widefat"
            >
                <option value="" <?php selected($robots_index, ''); ?>>
                    Default
                </option>
                <option value="1" <?php selected($robots_index, '1'); ?>>
                    Index
                </option>
                <option value="0" <?php selected($robots_index, '0'); ?>>
                    No Index
                </option>
            </select>
        </p>

        <p>
            <label for="livebid_robots_follow">
                <strong>Robots Follow</strong>
            </label>
            <select
                id="livebid_robots_follow"
                name="livebid_robots_follow"
                class="widefat"
            >
                <option value="" <?php selected($robots_follow, ''); ?>>
                    Default
                </option>
                <option value="1" <?php selected($robots_follow, '1'); ?>>
                    Follow
                </option>
                <option value="0" <?php selected($robots_follow, '0'); ?>>
                    No Follow
                </option>
            </select>
        </p>

        <?php
    }

    public function register_graphql_fields(): void
    {
        $string_fields = [
            'seoTitle' => [
                'meta_key' => '_livebid_seo_title',
                'description' => 'Custom SEO title for the post.',
            ],
            'seoDescription' => [
                'meta_key' => '_livebid_seo_description',
                'description' => 'Custom SEO meta description for the post.',
            ],
            'focusKeyword' => [
                'meta_key' => '_livebid_focus_keyword',
                'description' => 'Primary focus keyword for the post.',
            ],
            'canonicalUrl' => [
                'meta_key' => '_livebid_canonical_url',
                'description' => 'Canonical URL of the post.',
            ],
        ];

        foreach ($string_fields as $field_name => $config) {
            register_graphql_field('Post', $field_name, [
                'type' => 'String',
                'description' => $config['description'],
                'resolve' => static function ($post) use ($config) {
                    $value = get_post_meta(
                        $post->databaseId,
                        $config['meta_key'],
                        true
                    );

                    return $value !== '' ? $value : null;
                },
            ]);
        }

        $boolean_fields = [
            'robotsIndex' => [
                'meta_key' => '_livebid_robots_index',
                'description' => 'Whether search engines are allowed to index the post.',
            ],
            'robotsFollow' => [
                'meta_key' => '_livebid_robots_follow',
                'description' => 'Whether search engines are allowed to follow links on the post.',
            ],
        ];

        foreach ($boolean_fields as $field_name => $config) {
            register_graphql_field('Post', $field_name, [
                'type' => 'Boolean',
                'description' => $config['description'],
                'resolve' => static function ($post) use ($config) {
                    $value = get_post_meta(
                        $post->databaseId,
                        $config['meta_key'],
                        true
                    );

                    if ($value === '') {
                        return true;
                    }

                    return $value === '1';
                },
            ]);
        }

        register_graphql_field('Post', 'readingTime', [
            'type' => 'Int',
            'description' => 'Estimated reading time in minutes.',
            'resolve' => static function ($post) {
                $value = get_post_meta(
                    $post->databaseId,
                    '_livebid_reading_time',
                    true
                );

                return $value !== '' ? (int) $value : null;
            },
        ]);
    }

    public function save_post(int $post_id): void
    {
        if (
            !isset($_POST['livebid_seo_nonce']) ||
            !wp_verify_nonce(
                sanitize_text_field(wp_unslash($_POST['livebid_seo_nonce'])),
                'livebid_seo_save'
            )
        ) {
            return;
        }

        if (defined('DOING_AUTOSAVE') && DOING_AUTOSAVE) {
            return;
        }

        if (!current_user_can('edit_post', $post_id)) {
            return;
        }

        $text_fields = [
            'livebid_seo_title' => '_livebid_seo_title',
            'livebid_seo_description' => '_livebid_seo_description',
            'livebid_focus_keyword' => '_livebid_focus_keyword',
        ];

        foreach ($text_fields as $input => $meta_key) {
            if (!isset($_POST[$input])) {
                continue;
            }

            $raw_value = wp_unslash($_POST[$input]);

            $value = $input === 'livebid_seo_description'
                ? sanitize_textarea_field($raw_value)
                : sanitize_text_field($raw_value);

            if ($value === '') {
                delete_post_meta($post_id, $meta_key);
            } else {
                update_post_meta($post_id, $meta_key, $value);
            }
        }

        if (isset($_POST['livebid_canonical_url'])) {
            $canonical_url = esc_url_raw(
                wp_unslash($_POST['livebid_canonical_url'])
            );

            if ($canonical_url === '') {
                delete_post_meta($post_id, '_livebid_canonical_url');
            } else {
                update_post_meta(
                    $post_id,
                    '_livebid_canonical_url',
                    $canonical_url
                );
            }
        }

        $robots_fields = [
            'livebid_robots_index' => '_livebid_robots_index',
            'livebid_robots_follow' => '_livebid_robots_follow',
        ];

        foreach ($robots_fields as $input => $meta_key) {
            if (!isset($_POST[$input])) {
                continue;
            }

            $value = sanitize_text_field(wp_unslash($_POST[$input]));

            if ($value === '') {
                delete_post_meta($post_id, $meta_key);
            } elseif (in_array($value, ['0', '1'], true)) {
                update_post_meta($post_id, $meta_key, $value);
            }
        }
    }

    public function save_reading_time(
        int $post_id,
        \WP_Post $post,
        bool $update
    ): void {
        if (
            wp_is_post_revision($post_id) ||
            wp_is_post_autosave($post_id)
        ) {
            return;
        }

        $content = strip_shortcodes($post->post_content);
        $content = wp_strip_all_tags($content);

        preg_match_all('/[\p{L}\p{N}]+/u', $content, $matches);

        $word_count = count($matches[0]);

        if ($word_count === 0) {
            delete_post_meta($post_id, '_livebid_reading_time');
            return;
        }

        $reading_time = (int) ceil($word_count / 200);

        update_post_meta(
            $post_id,
            '_livebid_reading_time',
            $reading_time
        );
    }
}

new LiveBid_SEO();
