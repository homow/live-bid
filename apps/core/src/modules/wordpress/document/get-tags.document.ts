export const GET_TAGS = `
  query GetTags {
    tags(first: 100, where: { orderby: NAME, order: ASC }) {
      nodes {
        databaseId
        name
        slug
      }
    }
  }
`;
