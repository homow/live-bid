import type {GetPostsResponse} from "../../types";
import {gql, type TypedDocumentNode} from "@apollo/client";

// This first archive iteration uses the exact input shape supplied by the
// current GraphQL contract. Pagination variables will be introduced after
// confirming the schema's input type.
export const GET_POSTS: TypedDocumentNode<
  GetPostsResponse,
  Record<string, never>
> = gql`
    query GetPosts {
        posts(
            input: {
                page: 1
                limit: 5
                orderBy: updated_at
                sortBy: desc
            }
        ) {
            posts {
                databaseId
                slug
                title
                date
                readingTime
                excerpt
                commentCount
                featuredImage {
                    node {
                        altText
                        sourceUrl
                        mediaDetails {
                            height
                            width
                        }
                    }
                }
                categories {
                    nodes {
                        databaseId
                        name
                        slug
                    }
                }
                tags {
                    nodes {
                        databaseId
                        name
                        slug
                    }
                }
                author {
                    node {
                        avatar {
                            url
                        }
                        firstName
                        lastName
                        name
                        slug
                    }
                }
            }
            pageInfo {
                total
                totalPages
            }
        }
    }
`;
