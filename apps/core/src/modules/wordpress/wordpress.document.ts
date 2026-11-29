// GraphQL documents for WordPress. Operation names must match the
// operationName that WordpressService sends with each request.

const FEATURED_IMAGE = `
  featuredImage { node { sourceUrl altText mediaDetails { width height } } }
`;

const CATEGORIES = `categories { nodes { databaseId slug name } }`;

// Enough for cards and archives, no full body.
const POST_SUMMARY = `
  databaseId id slug date modified title excerpt commentCount
  ${FEATURED_IMAGE}
  ${CATEGORIES}
`;

// Never select the commenter's email here, this data goes to the public.
const COMMENT_FIELDS = `
  databaseId id date content parentDatabaseId
  author { node { name } }
`;

export const GET_POSTS = `
  query GetPosts($first: Int!, $after: String, $where: RootQueryToPostConnectionWhereArgs) {
    posts(first: $first, after: $after, where: $where) {
      pageInfo { hasNextPage endCursor }
      nodes { ${POST_SUMMARY} }
    }
  }
`;

export const GET_POST = `
  query GetPost($id: ID!, $idType: PostIdType!) {
    post(id: $id, idType: $idType) {
      id
      databaseId
      title
      content
      excerpt
      slug
      date
      dateGmt
      modified
      modifiedGmt
      status
      commentCount
      commentStatus
      authorDatabaseId
      authorId
      featuredImageDatabaseId
      featuredImageId
      guid
      link
      uri
      isSticky
      hasPassword

      author {
        node {
          id
          databaseId
          username
          name
          firstName
          lastName
          nickname
          slug
          email
          url
          description
          registeredDate
          locale
          avatar {
            default
            extraAttr
            forceDefault
            foundAvatar
            height
            isRestricted
            rating
            scheme
            size
            url
            width
          }
        }
      }

      featuredImage {
        node {
          id
          databaseId
          altText
          caption
          description
          mediaItemUrl
          sourceUrl
          srcSet
          sizes
          file
          filePath
          fileSize
          mimeType
          mediaType
          title
          slug
          date
          modified
          mediaDetails {
            file
            filePath
            height
            width
            sizes {
              file
              filePath
              fileSize
              height
              mimeType
              name
              sourceUrl
              width
            }
          }
        }
      }

      categories {
        nodes {
          id
          databaseId
          name
          slug
          description
          count
          link
          uri
        }
      }

      tags {
        nodes {
          id
          databaseId
          name
          slug
          description
          count
          link
          uri
        }
      }
    }
  }
`;

export const GET_CATEGORIES = `
  query GetCategories {
    categories(first: 100, where: { orderby: NAME, order: ASC }) {
      nodes { databaseId slug name count }
    }
  }
`;

// Top-level comments, each with its direct replies (two levels).
// For deeper threads, nest another `replies { nodes { ... } }` inside.
export const GET_COMMENTS = `
  query GetComments($first: Int!, $after: String, $where: RootQueryToCommentConnectionWhereArgs) {
    comments(first: $first, after: $after, where: $where) {
      pageInfo { hasNextPage endCursor }
      nodes {
        ${COMMENT_FIELDS}
        replies(first: 50, where: { order: ASC, orderby: COMMENT_DATE }) {
          nodes { ${COMMENT_FIELDS} }
        }
      }
    }
  }
`;

export const CREATE_COMMENT = `
  mutation CreateComment($input: CreateCommentInput!) {
    createComment(input: $input) {
      success
      comment { ${COMMENT_FIELDS} }
    }
  }
`;
