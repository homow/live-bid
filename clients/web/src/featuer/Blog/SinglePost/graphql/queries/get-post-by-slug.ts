import {gql} from "@apollo/client";

export const GET_POST_BY_SLUG = gql`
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
                }
            }

            seoDescription
            excerpt
            content
        }
    }
`;
