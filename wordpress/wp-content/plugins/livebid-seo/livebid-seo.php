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
        echo '<p>LiveBid SEO settings will appear here.</p>';
    }
}

new LiveBid_SEO();
