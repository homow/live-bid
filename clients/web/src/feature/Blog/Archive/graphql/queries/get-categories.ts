import {gql, type TypedDocumentNode} from "@apollo/client";

export interface Category {
  count: number;
  databaseId: number;
  name: string;
  slug: string;
}

export interface GetCategoriesResponse {
  postCategories: Category[];
}

export const GET_CATEGORIES: TypedDocumentNode<
  GetCategoriesResponse
> = gql`
    query GetCategories {
        postCategories {
            count
            databaseId
            name
            slug
        }
    }
`;
