const AUTHOR = `
  author {
    node {
      name
      slug
      lastName
      firstName
      avatar {
        url
      }
    }
  }
`;

const FEATURED_IMAGE = `
  featuredImage {
    node {
      sourceUrl
      altText
      mediaDetails {
        width
        height
      }
    }
  }
`;

const POST_DATES = `
  date
  modified
`;

const POST_SUMMARY = `
  excerpt
  commentCount
`;

const POST_TAXONOMY = `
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
`;

const POST_READING_TIME = `
  readingTime
`;

const POST_SEO = `
  seoTitle
  seoDescription
  focusKeyword
  canonicalUrl
  robotsIndex
  robotsFollow
`;

const POST_BASE = `
  databaseId
  id
  slug
  title
  ${POST_DATES}
  ${POST_SUMMARY}
  ${POST_SEO}
  ${POST_READING_TIME}
  ${AUTHOR}
  ${FEATURED_IMAGE}
  ${POST_TAXONOMY}
`;

export const GET_POST = `
  query GetPost($id: ID!, $idType: PostIdType!) {
    post(id: $id, idType: $idType) {
      ${POST_BASE}
      content
    }
  }
`;

export const GET_POSTS = `
  query GetPosts(
    $first: Int!
    $after: String
    $where: RootQueryToPostConnectionWhereArgs
  ) {
    posts(first: $first, after: $after, where: $where) {
      pageInfo {
        hasNextPage
        endCursor
      }
      nodes {
        ${POST_BASE}
      }
    }
  }
`;
