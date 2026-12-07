// Never select the commenter's email here, this data goes to the public.
const COMMENT_FIELDS = `
  databaseId id date content parentDatabaseId
  author { node { name } }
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
