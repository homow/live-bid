import {gql, type TypedDocumentNode} from "@apollo/client";

export interface Category {
  count: number;
  databaseId: number;
  name: string;
  slug: string;
}

export interface GetCategoriesResponse {
  categories: Category[];
}

export const GET_CATEGORIES: TypedDocumentNode<
  GetCategoriesResponse
> = gql`
    query GetCategories {
        categories {
            count
            databaseId
            name
            slug
        }
    }
`;
