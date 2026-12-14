import { gql } from "@apollo/client";

export const GET_POST_COMMENTS = gql`
  query GetPostComments($input: GetCommentsInput!) {
    postComments(input: $input) {
      comments {
        id
        post
        author_name
        date
        content {
          rendered
        }
        parent
        livebid_author {
          livebid_user_id
          display_name
          avatar_url
          role
        }
      }
      pageInfo {
        total
        totalPages
      }
    }
  }
`;

export const CREATE_POST_COMMENT = gql`
  mutation CreatePostComment($input: CreateCommentInput!) {
    createPostComment(input: $input) {
      success
    }
  }
`;
