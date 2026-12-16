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

type RecordStringUnknown = Record<string, unknown>;

export interface WordpressHttpRequestParams<TBody extends RecordStringUnknown> extends Omit<BaseWordpressHttpRequestParams, 'action'> {
  reqBody?: TBody;
  getHeaders?: string[];
  extraHeaders?: RecordStringUnknown;
}

export interface BaseWordpressGqlRequestParams<TVariables = RecordStringUnknown> {
  action: 'gql';
  query: string;
  variables?: TVariables;
  operation: WordpressGqlOperation;
}

export interface WordpressGqlRequestParams<TVariables = RecordStringUnknown> extends Omit<BaseWordpressGqlRequestParams<TVariables>, 'action'> {
  extraHeaders?: RecordStringUnknown;
}

export type WordpressHandleResponseParams<TVariables = RecordStringUnknown> = (
  BaseWordpressGqlRequestParams<TVariables> | BaseWordpressHttpRequestParams
  ) & {
  body?: RecordStringUnknown;
  extraHeaders?: RecordStringUnknown;
};

export interface HttpRequestResponseService<TData, THeader extends RecordStringUnknown> {
  body: TData;
  headers: Partial<THeader>;
}
