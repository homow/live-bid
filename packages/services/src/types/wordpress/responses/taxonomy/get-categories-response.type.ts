import type {CategoryWP} from "../../taxonomy";
import type {GraphQLResponseWP} from "../graphql-response.type";

export type RequireCategoriesWP = Pick<CategoryWP, 'count' | 'databaseId' | 'slug' | 'name'>;

export type GetCategoriesResponseWP = GraphQLResponseWP<{
  categories: {
    nodes: RequireCategoriesWP[];
  };
}>;
