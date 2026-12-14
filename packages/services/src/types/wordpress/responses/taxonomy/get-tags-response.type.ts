import type {TagWP} from "../../taxonomy";
import type {GraphQLResponseWP} from "../graphql-response.type";

export type RequireTagsWP = Pick<TagWP, 'count' | 'databaseId' | 'slug' | 'name'>;

export type GetTagsResponseWP = GraphQLResponseWP<{
  tags: {
    nodes: RequireTagsWP[];
  };
}>;
