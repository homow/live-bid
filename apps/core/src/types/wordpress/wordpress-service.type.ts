export type WordpressOperation =
  | "GetPost"
  | "GetPosts"
  | "GetComments"
  | "GetCategories"
  | "CreateComment";

export interface WordpressResponse<TData> {
  data?: TData;
  errors?: { message: string }[]
}
