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

export type WordpressRecordStringUnknown = Record<string, unknown>;

export interface WordpressHttpRequestParams<TBody extends WordpressRecordStringUnknown> extends Omit<BaseWordpressHttpRequestParams, 'action'> {
  reqBody?: TBody;
  getHeaders?: string[];
  extraHeaders?: WordpressRecordStringUnknown;
}

export interface BaseWordpressGqlRequestParams<TVariables = WordpressRecordStringUnknown> {
  action: 'gql';
  query: string;
  variables?: TVariables;
  operation: WordpressGqlOperation;
}

export interface WordpressGqlRequestParams<TVariables = WordpressRecordStringUnknown> extends Omit<BaseWordpressGqlRequestParams<TVariables>, 'action'> {
  extraHeaders?: WordpressRecordStringUnknown;
}

export type WordpressHandleResponseParams<TVariables = WordpressRecordStringUnknown> = (
  BaseWordpressGqlRequestParams<TVariables> | BaseWordpressHttpRequestParams
  ) & {
  body?: WordpressRecordStringUnknown;
  extraHeaders?: WordpressRecordStringUnknown;
};

export interface WordpressHttpRequestResponse<TData, THeader extends WordpressRecordStringUnknown> {
  body: TData;
  headers: Partial<THeader>;
}
