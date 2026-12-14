import type {HttpPageInfoWP} from "../../common";
import type {RequirePostWP} from "./get-post-response.type";

export type RequirePostsWP = Pick<RequirePostWP,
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

export interface GetPostsResponseWP {
  posts: RequirePostsWP[];
  pageInfo: HttpPageInfoWP;
}
