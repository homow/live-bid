export const GET_CATEGORIES = `
  query GetCategories {
    categories(first: 100, where: { orderby: NAME, order: ASC }) {
      nodes { databaseId slug name count }
    }
  }
`;
