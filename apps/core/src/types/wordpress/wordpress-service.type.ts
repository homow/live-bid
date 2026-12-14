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

export interface BaseWordpressHttpRequestParams {
  path: string;
  action: 'http';
  method?: 'POST' | 'GET';
  operation: WordpressHttpOperation;
}

export interface WordpressHttpRequestParams<TBody extends Record<string, unknown>> extends Omit<BaseWordpressHttpRequestParams, 'action'> {
  reqBody?: TBody;
  getHeaders?: string[];
  extraHeaders?: Record<string, string>;
}

export type WordpressHandleResponseParams = (
  | {
  action: 'gql';
  query: string;
  variables: object;
  operation: WordpressGqlOperation;
} | BaseWordpressHttpRequestParams
  ) & {
  extraHeaders?: Record<string, string>;
  body?: Record<string, unknown>;
};

export interface HttpRequestResponseService<TData, THeader extends Record<string, unknown>> {
  body: TData;
  headers: Partial<THeader>;
}
