import {gql, type TypedDocumentNode} from "@apollo/client";
import type {SinglePostProps, PostResponse} from '../../types';

export const GET_POST_BY_SLUG: TypedDocumentNode<
  PostResponse,
  SinglePostProps
> = gql`
    query GetPostBySlug($slug: String!) {
        post(slug: $slug) {
            commentCount
            databaseId
            id
            date
            modified
            readingTime
            focusKeyword
            title
            slug
            canonicalUrl
            seoTitle
            robotsIndex
            robotsFollow

            categories {
                nodes {
                    databaseId
                    name
                    slug
                }
            }

            featuredImage {
                node {
                    mediaDetails {
                        height
                        width
                    }
                    altText
                    sourceUrl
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
                    name
                    slug
                    lastName
                    firstName
                }
            }

            seoDescription
            excerpt
            content
        }
    }
`;
