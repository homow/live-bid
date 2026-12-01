<?php
/**
 * Plugin Name: LiveBid Posts Endpoint
 * Description: Same query params as /wp/v2/posts, but returns our own lean output shape.
 */

if (!defined('ABSPATH')) {
    exit;
}

add_action('rest_api_init', function () {
    (new LiveBid_Posts_Controller())->register_routes();
});

class LiveBid_Posts_Controller extends WP_REST_Posts_Controller
{
    public function __construct()
    {
        parent::__construct('post');
        $this->namespace = 'livebid/v1';
        $this->rest_base = 'posts';
    }

    public function register_routes()
    {
        register_rest_route($this->namespace, '/' . $this->rest_base, [
            'methods'             => WP_REST_Server::READABLE,
            'callback'            => [$this, 'get_items'],
            'permission_callback' => [$this, 'get_items_permissions_check'],
            // Exactly the same params core exposes, validation included
            'args'                => $this->get_collection_params(),
        ]);
    }

    // Core calls this once per post. We skip the heavy rendering here and
    // just hand the raw post back, then build our own shape in one batch below.
    public function prepare_item_for_response($item, $request)
    {
        return new WP_REST_Response(['post' => $item]);
    }

    public function get_items($request)
    {
        // Core does the filtering, pagination and the X-WP-Total headers for us
        $response = parent::get_items($request);

        if (is_wp_error($response)) {
            return $response;
        }

        $posts = array_column($response->get_data(), 'post');
        $response->set_data($this->build_items($posts));

        return $response;
    }

    private function build_items(array $posts): array
    {
        if (!$posts) {
            return [];
        }

        $ids        = wp_list_pluck($posts, 'ID');
        $author_ids = array_values(array_unique(array_map('intval', wp_list_pluck($posts, 'post_author'))));

        // Warm every cache in bulk so the loop below never hits the DB per post
        update_meta_cache('post', $ids);
        update_object_term_cache($ids, 'post');

        $thumb_ids = [];
        foreach ($ids as $id) {
            $thumb = (int) get_post_meta($id, '_thumbnail_id', true);
            if ($thumb) {
                $thumb_ids[$id] = $thumb;
            }
        }
        if ($thumb_ids) {
            _prime_post_caches(array_values($thumb_ids), false, true);
        }

        cache_users($author_ids);
        update_meta_cache('user', $author_ids);

        $pick_terms = static function (int $post_id, string $taxonomy): array {
            $terms = get_the_terms($post_id, $taxonomy);

            if (!$terms || is_wp_error($terms)) {
                return [];
            }

            return array_map(static fn($t) => [
                'databaseId' => (int) $t->term_id,
                'name'       => $t->name,
                'slug'       => $t->slug,
            ], array_values($terms));
        };

        $items = [];

        foreach ($posts as $post) {
            $id = $post->ID;

            $featured = null;
            if (isset($thumb_ids[$id])) {
                $thumb = $thumb_ids[$id];
                $meta  = wp_get_attachment_metadata($thumb);

                $featured = [
                    'node' => [
                        'mediaDetails' => [
                            'height' => isset($meta['height']) ? (int) $meta['height'] : null,
                            'width'  => isset($meta['width']) ? (int) $meta['width'] : null,
                        ],
                        'altText'   => get_post_meta($thumb, '_wp_attachment_image_alt', true) ?: null,
                        'sourceUrl' => wp_get_attachment_url($thumb) ?: null,
                    ],
                ];
            }

            $author = null;
            $user   = get_userdata((int) $post->post_author);
            if ($user) {
                $author = [
                    'node' => [
                        'avatar'    => ['url' => get_avatar_url($user->ID, ['size' => 96])],
                        'firstName' => $user->first_name ?: null,
                        'lastName'  => $user->last_name ?: null,
                        'name'      => $user->display_name,
                        'slug'      => $user->user_nicename,
                    ],
                ];
            }

            $reading_time = get_post_meta($id, '_livebid_reading_time', true);

            $items[] = [
                'commentCount'  => (int) $post->comment_count,
                'databaseId'    => (int) $id,
                // Same global id format WPGraphQL used: base64("post:ID")
                'id'            => base64_encode('post:' . $id),
                'date'          => mysql2date('Y-m-d\TH:i:s', $post->post_date, false),
                'readingTime'   => $reading_time !== '' ? (int) $reading_time : null,
                'title'         => get_the_title($post),
                'slug'          => $post->post_name,
                'featuredImage' => $featured,
                'categories'    => ['nodes' => $pick_terms($id, 'category')],
                'tags'          => ['nodes' => $pick_terms($id, 'post_tag')],
                'author'        => $author,
                'excerpt'       => apply_filters('the_excerpt', get_the_excerpt($post)),
            ];
        }

        return $items;
    }
}
