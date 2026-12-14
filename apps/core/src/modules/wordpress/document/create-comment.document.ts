export const CREATE_COMMENT = `
  mutation CreateComment($input: CreateCommentInput!) {
    createComment(input: $input) {
      success
      comment {
        id
        databaseId
        content
        date
        parent {
          node {
            databaseId
          }
        }
      }
    }
  }
`;
