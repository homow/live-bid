export type WordpressGqlOperation =
  | "GetPost"
  | "GetPosts"
  | "GetComments"
  | "GetCategories"
  | "CreateComment";

export type WordpressHttpOperation =
  | 'GetPosts'
  | 'GetComments';

export interface WordpressResponse<TData> {
  data?: TData;
  errors?: { message: string }[]
}

export type WordpressHandleResponseParams = (
  | {
  action: 'gql';
  query: string;
  variables: object;
  operation: WordpressGqlOperation;
} | {
  path: string;
  action: 'http';
  operation: WordpressHttpOperation;
}
  ) & {
  extraHeaders?: Record<string, string>;
};
