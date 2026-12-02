import type {RequirePostWP} from "./get-post-response.type";

export type GetPostsResponseWP = Pick<RequirePostWP,
  | 'databaseId'
  | 'slug'
  | 'title'
  | 'date'
  | 'featuredImage'
  | 'excerpt'
  | 'categories'
  | 'readingTime'
  | 'commentCount'
  | 'author'
  | 'tags'
>;
