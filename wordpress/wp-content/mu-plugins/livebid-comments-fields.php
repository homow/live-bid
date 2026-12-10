<?php

add_action('rest_api_init', function () {
    register_rest_field('comment', 'first_reply_id', [
        'get_callback' => function ($comment) {
            $replies = get_comments([
                'parent'  => (int) $comment['id'],
                'status'  => 'approve',
                'orderby' => 'comment_date_gmt',
                'order'   => 'ASC',
                'number'  => 1,
                'fields'  => 'ids',
            ]);

            return $replies ? (int) $replies[0] : null;
        },
        'schema' => [
            'description' => 'ID of the first approved reply.',
            'type'        => ['integer', 'null'],
            'context'     => ['view', 'edit'],
        ],
    ]);
});
