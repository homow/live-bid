import type {CategoryWP} from "../../taxonomy";
import type {GraphQLResponseWP} from "../graphql-response.type";

export type GetCategoriesResponseWP = GraphQLResponseWP<{
  categories: {
    nodes: Pick<CategoryWP, 'count' | 'databaseId' | 'slug' | 'name'>[];
  };
}>;
