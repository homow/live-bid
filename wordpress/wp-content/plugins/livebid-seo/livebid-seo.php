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
        ?>

        <p>
            <label for="livebid_seo_title"><strong>SEO Title (تایتل سئو)</strong></label>
            <input
                type="text"
                id="livebid_seo_title"
                name="livebid_seo_title"
                value="<?php echo esc_attr($seo_title); ?>"
                class="widefat"
            >
        </p>

        <p>
            <label for="livebid_seo_description"><strong>Meta Description (توضیحات متا)</strong></label>
            <textarea
                id="livebid_seo_description"
                name="livebid_seo_description"
                rows="4"
                class="widefat"
            ><?php echo esc_textarea($seo_description); ?></textarea>
        </p>

        <?php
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

        $fields = [
            'livebid_seo_title' => '_livebid_seo_title',
            'livebid_seo_description' => '_livebid_seo_description',
        ];

        foreach ($fields as $input => $meta_key) {
            if (!isset($_POST[$input])) {
                continue;
            }

            $value = sanitize_text_field(wp_unslash($_POST[$input]));

            if ($value === '') {
                delete_post_meta($post_id, $meta_key);
            } else {
                update_post_meta($post_id, $meta_key, $value);
            }
        }
    }
}

new LiveBid_SEO();
