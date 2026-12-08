import type {GetPostsResponse} from "../../types";
import {gql, type TypedDocumentNode} from "@apollo/client";

export interface GetPostsVariables {
  input: {
    page: number;
    limit: number;
    orderBy: "created_at" | "updated_at";
    sortBy: "desc" | "asc";
    categories?: number[];
    tags?: number[];
  };
}

export const GET_POSTS: TypedDocumentNode<
  GetPostsResponse,
  GetPostsVariables
> = gql`
    query GetPosts($input: BasePaginationInputs!) {
        posts(input: $input) {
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
