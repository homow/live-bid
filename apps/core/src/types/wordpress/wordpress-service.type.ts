export type WordpressGqlOperation =
  | "GetPost"
  | "GetTags"
  | "GetPosts"
  | "GetComments"
  | "GetCategories"
  | "CreateComment";

export type WordpressHttpOperation =
  | 'GetPosts'
  | 'GetComments'
  | 'UpdateUserData';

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
  body?: Record<string, unknown>;
};

export interface HttpRequestResponseService<TData, THeader extends Record<string, unknown>> {
  body: TData;
  headers: Partial<THeader>;
}
