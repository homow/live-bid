import {
  RequirePostsWP,
  GetPostResponseWP,
  GetPostsResponseWP,
  GetPostVariablesWP,
  GetCommentsResponseWP,
  GetPostResponseService,
  GetPostsRequestService,
  GetCommentsVariablesWP,
  CreateCommentResponseWP,
  GetCategoriesResponseWP,
  CreateCommentVariablesWP, GetCategoriesResponseService, GetTagsResponseWP, GetTagsResponseService,
} from "@live-bid/services/types";

import {PinoLogger} from "nestjs-pino";
import {ConfigService} from "@app/core/common/modules";
import {Injectable, OnModuleInit} from "@nestjs/common";
import {BaseOrderByEnum} from "@live-bid/contracts/enums";
import {GET_POST, GET_CATEGORIES, GET_TAGS} from "./document";
import {CREATE_COMMENT, GET_COMMENTS} from "./wordpress.document";
import {AppException, throwNotFound} from "@live-bid/services/lib";
import type {HttpRequestResponseService, WordpressGqlOperation, WordpressHandleResponseParams, WordpressHttpOperation, WordpressResponse} from "@app/core/types/wordpress";

/**
 * Maximum number of records allowed in a single paginated request.
 *
 * Prevents excessively large WordPress GraphQL queries and
 * helps control response size and external API resource consumption.
 */
const MAX_PAGE_SIZE = 100;

/**
 * Default number of records returned when the requested page size
 * is missing, invalid, or less than one.
 */
const DEFAULT_PAGE_SIZE = 10;

/**
 * **Normalize pagination page size**
 *
 * Validates and normalizes a requested page size against the
 * service pagination limits.
 *
 * @param n - Requested number of records per page.
 *
 * @returns {number} A valid page size between 1 and `MAX_PAGE_SIZE`,
 * or `DEFAULT_PAGE_SIZE` when the supplied value is invalid.
 *
 * @remarks
 * - Accepts only safe integers greater than zero.
 * - Caps valid values at `MAX_PAGE_SIZE`.
 * - Falls back to `DEFAULT_PAGE_SIZE` for missing, fractional,
 *   unsafe, zero, or negative values.
 *
 * @example
 * pageSize(25);  // 25
 * pageSize(150); // 100
 * pageSize(0);   // 10
 * pageSize();    // 10
 */
const pageSize = (n?: number): number =>
  Number.isSafeInteger(n) && n! > 0
    ? Math.min(n!, MAX_PAGE_SIZE)
    : DEFAULT_PAGE_SIZE;

/**
 * **WordpressService**
 *
 * Central service responsible for communicating with the external
 * WordPress GraphQL API and providing WordPress content operations
 * to the Core microservice.
 *
 * Encapsulates GraphQL request execution, authentication headers,
 * request timeouts, response validation, error mapping, and
 * structured logging.
 *
 * @remarks
 * - **External Communication:** all WordPress API requests are executed
 *   through the private `request()` method.
 * - **Authentication:** authenticates requests using the
 *   `X-LiveBid-Secret` HTTP header.
 * - **Timeout Handling:** aborts requests that exceed the configured
 *   5-second timeout.
 * - **Error Mapping:** converts network, HTTP, JSON parsing, and
 *   GraphQL failures into application-level `AppException` instances.
 * - **Logging:** records internal failure details through `PinoLogger`
 *   without exposing raw WordPress errors to API consumers.
 * - **Pagination:** applies bounded page sizes to collection queries.
 * - **Lifecycle Validation:** verifies required WordPress configuration
 *   during module initialization.
 *
 * ### Supported operations
 *
 * | Method | Description |
 * |---|---|
 * | `getPosts` | Retrieves paginated WordPress posts. |
 * | `getPost` | Retrieves a single post by its identifier. |
 * | `getCategories` | Retrieves WordPress categories. |
 * | `getTags` | Retrieves WordPress tags. |
 * | `getComments` | Retrieves paginated post comments. |
 * | `createComment` | Creates a comment on a WordPress post. |
 *
 * @example
 * const post = await wordpressService.getPost({
 *   idType: PostIdTypeWP.SLUG,
 *   id: "getting-started",
 * });
 */
@Injectable()
export class WordpressService implements OnModuleInit {
  /**
   * Creates the WordPress service and configures its logger context.
   *
   * @param logger - Pino logger instance used for recording
   * WordPress communication and integration errors.
   *
   * @param config
   * @remarks
   * - Initializes the service-specific logging context using
   *   `WordpressService.name`.
   * - Reads the WordPress GraphQL endpoint and shared secret
   *   from environment variables.
   * - Missing configuration is validated during `onModuleInit()`.
   */
  constructor(
    private readonly logger: PinoLogger,
    private readonly config: ConfigService
  ) {
    this.logger.setContext(WordpressService.name);
  }

  /**
   * **Validate WordPress integration configuration**
   *
   * Executes during NestJS module initialization to ensure that
   * the required WordPress GraphQL configuration is available.
   *
   * @throws {Error} When `WORDPRESS_GRAPHQL_URL` or
   * `WORDPRESS_GRAPHQL_SECRET` is missing or empty.
   *
   * @remarks
   * - Runs automatically through the NestJS `OnModuleInit` lifecycle hook.
   * - Performs fail-fast configuration validation.
   * - Prevents the application from starting with an incomplete
   *   WordPress integration configuration.
   * - Avoids sending requests to an empty or invalid endpoint.
   *
   * @example
   * // Required environment variables:
   * WORDPRESS_GRAPHQL_URL=https://example.com/graphql
   * WORDPRESS_GRAPHQL_SECRET=your-shared-secret
   */
  onModuleInit(): void {
    // Better to crash at boot than to send every request to "".
    if (
      !this.config.wordpress.graphqlUrl ||
      !this.config.wordpress.httpUrl ||
      !this.config.wordpress.secret
    ) {
      throw new Error("WORDPRESS_GRAPHQL_URL and WORDPRESS_HTTP_URL and WORDPRESS_API_SECRET must be set");
    }
  }

  /**
   * Parses and validates a WordPress HTTP response body.
   *
   * Checks the HTTP response status and parses the response body as JSON.
   * Converts unsuccessful HTTP responses and JSON parsing failures into
   * sanitized application-level exceptions.
   *
   * @template T - Expected response body type.
   *
   * @param res - Fetch API response returned by the WordPress endpoint.
   * @param operation - Operation name used for logging and error identification.
   *
   * @returns {Promise<T>} The parsed JSON response body.
   *
   * @throws {AppException} 502 — WordPress returned a non-successful HTTP response.
   * @throws {AppException} 502 — Response body could not be parsed as valid JSON.
   *
   * @remarks
   * - **HTTP Validation:** Checks `Response.ok` before attempting to parse the body.
   * - **Status Mapping:** Maps all unsuccessful HTTP responses to HTTP 502 instead
   *   of forwarding WordPress status codes to the application clients.
   * - **JSON Parsing:** Uses the Fetch API's `Response.json()` method to parse
   *   the response body.
   * - **Error Logging:** Logs the operation name and internal HTTP or parsing
   *   failure details.
   * - **Error Exposure:** Returns sanitized error messages through `AppException`
   *   without exposing WordPress response details to callers.
   * - **GraphQL Handling:** Does not inspect GraphQL-specific fields such as
   *   `errors` or `data`. Those checks are handled by `gqlRequest()`.
   * - **Response Consumption:** The response body is consumed during JSON parsing
   *   and cannot be read again afterward.
   */
  async handleReqBody<T>(res: Response, operation: string): Promise<T> {
    if (!res.ok) {
      // We don't pass WordPress's status through: a 403 from its gate would
      // look like an auth problem to our own clients.
      this.logger.error(`${operation} got HTTP ${res.status} from WordPress`);
      throw new AppException({
        statusCode: 502,
        code: "WORDPRESS_ERROR",
        message: "Content service returned an error",
      });
    }

    let body: T;

    try {
      body = await res.json() as T;
      return body;
    } catch {
      this.logger.error(`${operation} returned a non-JSON body`);
      throw new AppException({
        statusCode: 502,
        code: "WORDPRESS_ERROR",
        message: "Content service returned an invalid response",
      });
    }
  }

  /**
   * Executes an HTTP request against the configured WordPress service.
   *
   * Builds and sends either a GraphQL POST request or a WordPress REST API
   * GET request according to the supplied action parameters.
   *
   * Handles common request configuration, authentication headers, timeout
   * enforcement, network error logging, and application-level exception mapping.
   *
   * @param params - Request configuration describing the target endpoint,
   * request action, operation name, and optional headers.
   *
   * @returns {Promise<Response>} The raw Fetch API response returned by WordPress.
   *
   * @throws {AppException} 504 — The WordPress request exceeded the configured timeout.
   * @throws {AppException} 502 — The request failed due to a network or connection error.
   *
   * @remarks
   * - **GraphQL Requests:** Uses HTTP POST against `gqlUrl` with a JSON body
   *   containing `operationName`, `query`, and `variables`.
   * - **REST Requests:** Uses HTTP GET against the path provided in the request
   *   parameters.
   * - **Authentication:** Includes the `X-LiveBid-Secret` header in every request.
   * - **Content Type:** Sets the default `Content-Type` header to
   *   `application/json`.
   * - **Custom Headers:** Merges `extraHeaders` after the default headers.
   *   Consequently, custom headers can override default values, including
   *   the authentication secret.
   * - **Timeout:** Applies a five-second timeout using `AbortSignal.timeout(5000)`.
   * - **Network Errors:** Maps timeout failures to HTTP 504 and other fetch
   *   failures to HTTP 502.
   * - **HTTP Status Handling:** Returns the raw response without checking
   *   `Response.ok`. HTTP status validation is delegated to `handleReqBody()`.
   * - **Error Logging:** Logs the operation name and underlying fetch error
   *   while exposing a sanitized application-level message.
   *
   * @example
   * const response = await this.handleResponse({
   *   action: 'gql',
   *   operation: 'GetPost',
   *   query: GET_POST,
   *   variables: {
   *     idType: PostIdTypeWP.SLUG,
   *     id: 'getting-started',
   *   },
   * });
   */
  async handleResponse(params: WordpressHandleResponseParams): Promise<Response> {
    let res: Response;
    let url: string;

    const requestInit: globalThis.RequestInit = {
      headers: {
        "Content-Type": "application/json",
        "X-LiveBid-Secret": this.config.wordpress.secret,
        ...(params.extraHeaders !== undefined ? params.extraHeaders : {}),
      },
      signal: AbortSignal.timeout(5000),
    };

    if (params.action === 'gql') {
      const {operation, query, variables} = params;
      url = this.config.wordpress.graphqlUrl;

      requestInit.method = 'POST';
      requestInit.body = JSON.stringify({operationName: operation, query, variables});
    } else {
      url = params.path;
      requestInit.method = 'GET';
    }

    try {
      res = await fetch(url, requestInit);
    } catch (error) {
      // Network failure or timeout: WordPress is down or slow, not the caller's fault.
      const timedOut = (error as Error).name === "TimeoutError";
      this.logger.error(`${params.operation} failed: ${(error as Error).message}`);
      throw new AppException({
        statusCode: timedOut ? 504 : 502,
        code: "WORDPRESS_UNAVAILABLE",
        message: "Content service is unavailable",
      });
    }

    return res;
  }

  /**
   * Executes a WordPress GraphQL operation and returns its data payload.
   *
   * Sends the supplied GraphQL document and variables to the configured
   * WordPress GraphQL endpoint. Validates the HTTP response body and checks
   * for GraphQL-level errors before returning the `data` property.
   *
   * @template TData - Expected shape of the GraphQL `data` payload.
   *
   * @param operation - GraphQL operation name used for request identification
   * and logging.
   * @param query - GraphQL document string representing the operation.
   * @param variables - Variables supplied to the GraphQL operation.
   * Defaults to an empty object.
   * @param extraHeaders - Additional HTTP headers merged into the default
   * request headers. Defaults to an empty object.
   *
   * @returns {Promise<TData>} The validated `data` payload returned by WordPress.
   *
   * @throws {AppException} 504 — The request exceeded the configured timeout.
   * @throws {AppException} 502 — Network failure or WordPress service unavailability.
   * @throws {AppException} 502 — WordPress returned an unsuccessful HTTP response.
   * @throws {AppException} 502 — The response body contains invalid JSON.
   * @throws {AppException} 502 — GraphQL returned errors or omitted the `data` payload.
   *
   * @remarks
   * - **HTTP Method:** Executes GraphQL operations using HTTP POST.
   * - **Request Delegation:** Uses `handleResponse()` to configure and execute
   *   the HTTP request.
   * - **Response Parsing:** Delegates HTTP status validation and JSON parsing
   *   to `handleReqBody()`.
   * - **GraphQL Validation:** Checks the `errors` array because GraphQL
   *   operations can fail while still returning HTTP 200.
   * - **Data Validation:** Rejects responses containing GraphQL errors or
   *   a falsy `data` value.
   * - **Return Value:** Returns only `body.data`, not the complete GraphQL
   *   response envelope.
   * - **Error Logging:** Logs GraphQL error messages internally while exposing
   *   a sanitized `AppException` to callers.
   *
   * @example
   * const data = await this.gqlRequest<GetPostResponseWP['data']>(
   *   'GetPost',
   *   GET_POST,
   *   {
   *     idType: PostIdTypeWP.SLUG,
   *     id: 'getting-started',
   *   },
   * );
   */
  private async gqlRequest<TData>(
    operation: WordpressGqlOperation,
    query: string,
    variables: object = {},
    extraHeaders: Record<string, string> = {},
  ): Promise<TData> {
    const res = await this.handleResponse({
      query,
      variables,
      operation,
      extraHeaders,
      action: 'gql',
    });

    const body = await this.handleReqBody<WordpressResponse<TData>>(res, operation);

    // GraphQL reports failures with HTTP 200 plus an `errors` array.
    if (body.errors?.length || !body.data) {
      this.logger.error(
        `${operation} GraphQL errors: ${body.errors?.map((e) => e.message).join("; ") ?? "no data"}`,
      );
      throw new AppException({
        statusCode: 502,
        code: "WORDPRESS_ERROR",
        message: "Content service returned an error",
      });
    }

    return body.data;
  }

  /**
   * Executes a WordPress REST API GET request and optionally extracts response headers.
   *
   * Sends a GET request to the configured WordPress REST endpoint, parses
   * the response body as JSON, and collects the requested HTTP response
   * headers into a typed object.
   *
   * @template TData - Expected JSON response body type.
   * @template THeader - Shape of the response headers to extract.
   *
   * @param path - Relative REST API path appended to the configured HTTP base URL.
   * @param operation - Operation identifier used for logging and error reporting.
   * @param extraHeaders - Additional HTTP request headers.
   * Defaults to an empty object.
   * @param getHeaders - Names of response headers to extract.
   * Defaults to an empty array.
   *
   * @returns {Promise<{ body: TData; headers: Partial<THeader> }>}
   * An object containing the parsed response body and the requested response headers.
   *
   * @throws {AppException} 504 — The request exceeded the configured timeout.
   * @throws {AppException} 502 — Network failure or WordPress service unavailability.
   * @throws {AppException} 502 — WordPress returned an unsuccessful HTTP response.
   * @throws {AppException} 502 — The response body contains invalid JSON.
   *
   * @remarks
   * - **HTTP Method:** Executes requests using HTTP GET through `handleResponse()`.
   * - **URL Construction:** Appends the supplied path to the configured
   *   `httpUrl` base URL.
   * - **Request Headers:** Forwards optional custom headers to `handleResponse()`.
   * - **Response Parsing:** Delegates HTTP status validation and JSON parsing
   *   to `handleReqBody()`.
   * - **Header Extraction:** Reads only the header names provided through
   *   `getHeaders` using `Response.headers.get()`.
   * - **Missing Headers:** Headers that are not present in the response
   *   are represented by `null` values.
   * - **Header Typing:** Uses `Partial<THeader>` because only explicitly
   *   requested headers are populated.
   * - **Response Structure:** Returns the parsed JSON body and extracted
   *   headers separately.
   *
   * @example
   * const result = await this.httpRequest<
   *   RequirePostsWP[],
   *   {
   *     'x-wp-total': string | null;
   *     'x-wp-totalpages': string | null;
   *   }
   * >(
   *   'livebid/v1/posts?page=1&per_page=10',
   *   'GetPosts',
   *   {},
   *   ['x-wp-total', 'x-wp-totalpages'],
   * );
   */
  private async httpRequest<TData, THeader extends Record<string, unknown>>(
    path: string,
    operation: WordpressHttpOperation,
    extraHeaders: Record<string, string> = {},
    getHeaders: string[] = [],
  ): Promise<HttpRequestResponseService<TData, Partial<THeader>>> {
    const res = await this.handleResponse({
      operation,
      extraHeaders,
      action: 'http',
      path: `${this.config.wordpress.httpUrl}/${path}`,
    });

    const headers: Partial<THeader> = {};

    if (getHeaders.length) {
      getHeaders.forEach((h) => {
        headers[h as keyof THeader] = res.headers.get(h) as THeader[keyof THeader];
      });
    }

    const body = await this.handleReqBody<TData>(res, operation);

    return {
      body,
      headers,
    };
  }

  /**
   * Retrieves a paginated collection of WordPress posts.
   *
   * Fetches posts through the custom WordPress REST API endpoint and maps
   * the returned pagination headers into the application's page information
   * structure.
   *
   * @param pagination - Pagination and sorting options.
   * Includes the requested page, page size, ordering field, and sort direction.
   *
   * @returns {Promise<GetPostsResponseWP>} An object containing the retrieved
   * posts and pagination metadata.
   *
   * @remarks
   * - **Endpoint:** Uses the `livebid/v1/posts` WordPress REST API endpoint.
   * - **Pagination:** Maps `page` and `limit` to the `page` and `per_page`
   *   query parameters.
   * - **Sorting:** Maps `updated_at` to the WordPress `modified` ordering field.
   *   Other ordering values are mapped to `date`.
   * - **Sort Direction:** Forwards `sortBy` as the WordPress `order` parameter.
   * - **Query Encoding:** Uses `URLSearchParams` to encode the request parameters.
   * - **Response Body:** Returns the posts received from the REST API.
   * - **Pagination Metadata:** Reads `x-wp-total` and `x-wp-totalpages`
   *   from the HTTP response headers and converts their values to numbers.
   * - **Missing Headers:** Defaults missing pagination header values to zero.
   * - **Request Delegation:** Uses `httpRequest()` for HTTP execution,
   *   response parsing, and pagination header extraction.
   *
   * @example
   * const result = await wordpressService.getPosts({
   *   page: 1,
   *   limit: 20,
   *   orderBy: BaseOrderByEnum.updated_at,
   *   sortBy: 'desc',
   * });
   *
   * // result.posts
   * // result.pageInfo.total
   * // result.pageInfo.totalPages
   */
  async getPosts({page, limit, orderBy, sortBy, categories, tags}: GetPostsRequestService): Promise<GetPostsResponseWP> {
    const params = new URLSearchParams({
      page: String(page),
      per_page: String(limit),
      orderby: String(orderBy === BaseOrderByEnum.updated_at ? 'modified' : 'date'),
      order: String(sortBy),
      ...(categories && {categories}),
      ...(tags && {tags})
    });

    const path = `livebid/v1/posts?${params.toString()}`;

    const data = await this.httpRequest<
      RequirePostsWP[],
      {
        'x-wp-total': number | string;
        'x-wp-totalpages': number | string;
      }
    >(
      path,
      'GetPosts',
      {},
      ['x-wp-total', 'x-wp-totalpages']
    );

    return {
      posts: data.body,
      pageInfo: {
        total: Number(data.headers["x-wp-total"] ?? 0),
        totalPages: Number(data.headers["x-wp-totalpages"] ?? 0)
      }
    };
  }

  /**
   * **Retrieve a single WordPress post**
   *
   * Fetches a WordPress post using the `GetPost` GraphQL operation
   * and returns the post entity from the GraphQL response.
   *
   * @param variables - GraphQL variables identifying the requested post,
   * including its identifier type and value.
   *
   * @returns {Promise<PostWP | null>} The matching WordPress post,
   * or `null` when the requested post does not exist.
   *
   * @remarks
   * - Supports the identifier strategies defined by `GetPostVariablesWP`.
   * - Executes the request through the centralized `request()` method.
   * - Extracts the `post` property from the GraphQL response data.
   * - Treats a missing post as a normal lookup result rather than
   * an application-level error.
   * - Propagates communication and GraphQL errors handled by `request()`.
   *
   * @example
   * const post = await wordpressService.getPost({
   *   idType: PostIdTypeWP.SLUG,
   *   id: "getting-started",
   * });
   */
  async getPost(variables: GetPostVariablesWP): Promise<GetPostResponseService> {
    const data = await this.gqlRequest<GetPostResponseWP['data']>('GetPost', GET_POST, variables);

    const post = data?.post;
    if (!post) throwNotFound('Post', 'slug');

    // A missing post is a normal case (null), not an error.
    return post;
  }

  /**
   * **Retrieve WordPress categories**
   *
   * Fetches the available categories from WordPress using
   * the `GetCategories` GraphQL operation.
   *
   * @returns {Promise<GetCategoriesResponseService>} An array of
   * WordPress categories containing their database ID, name,
   * slug, and post count.
   *
   * @remarks
   * - **GraphQL Operation:** Executes the `GET_CATEGORIES` document.
   * - **Variables:** Does not require additional GraphQL variables.
   * - **Request Execution:** Delegates GraphQL request execution,
   *   HTTP communication, and response validation to `gqlRequest()`.
   * - **Response Extraction:** Returns the category nodes from
   *   `result.categories.nodes`.
   * - **Empty Response:** Throws an application-level exception
   *   when WordPress returns an empty category collection.
   *
   * @throws {AppException} 404 — No categories were returned by WordPress.
   * @throws {AppException} 502 — WordPress communication or GraphQL request failed.
   *
   * @example
   * const categories = await wordpressService.getCategories();
   *
   * // Returns:
   * // [
   * //   {
   * //     databaseId: 1,
   * //     name: "Technology",
   * //     slug: "technology",
   * //     count: 12,
   * //   },
   * // ]
   */
  async getCategories(): Promise<GetCategoriesResponseService> {
    const result = await this.gqlRequest<GetCategoriesResponseWP['data']>('GetCategories', GET_CATEGORIES);

    if (!result || !result.categories.nodes.length) throw new AppException({
      statusCode: 404,
      code: 'WP_CATEGORIES_NOT_FOUND',
      message: 'No categories returned from WordPress',
    });

    return result.categories.nodes;
  }

  /**
   * **Retrieve WordPress tags**
   *
   * Fetches the available tags from WordPress using
   * the `GetTags` GraphQL operation.
   *
   * @returns {Promise<GetTagsResponseService>} An array of WordPress
   * tags containing their database ID, name, and slug.
   *
   * @remarks
   * - **GraphQL Operation:** Executes the `GET_TAGS` GraphQL document.
   * - **Variables:** Does not require additional GraphQL variables.
   * - **Request Execution:** Delegates HTTP communication,
   *   response parsing, and GraphQL error handling to `gqlRequest()`.
   * - **Response Extraction:** Returns the tag nodes from
   *   `result.tags.nodes`.
   * - **Empty Response:** Throws an application-level exception
   *   when WordPress returns an empty tag collection.
   *
   * @throws {AppException} 404 — No tags were returned by WordPress.
   * @throws {AppException} 502 — WordPress communication or GraphQL request failed.
   *
   * @example
   * const tags = await wordpressService.getTags();
   *
   * // Returns:
   * // [
   * //   {
   * //     databaseId: 15,
   * //     name: "account",
   * //     slug: "account",
   * //   },
   * // ]
   */
  async getTags(): Promise<GetTagsResponseService> {
    const result = await this.gqlRequest<GetTagsResponseWP['data']>('GetTags', GET_TAGS);

    if (!result || !result.tags.nodes.length) throw new AppException({
      statusCode: 404,
      code: 'WP_TAGS_NOT_FOUND',
      message: 'No tags returned from WordPress',
    });

    return result.tags.nodes;
  }

  /**
   * **Retrieve paginated WordPress comments**
   *
   * Fetches comments from WordPress using the `GetComments`
   * GraphQL operation.
   *
   * @param variables - GraphQL variables controlling pagination
   * and optional comment filtering.
   *
   * @returns {Promise<GetCommentsResponseWP["data"]>} The GraphQL data
   * containing the requested comments.
   *
   * @remarks
   * - Normalizes the requested page size using `pageSize()`.
   * - Enforces the configured maximum page size.
   * - Defaults to retrieving top-level comments by setting `parent: 0`.
   * - Applies ascending or descending ordering according to
   * the `COMMENT_DATE` ordering field configured by this query.
   * - Caller-provided `where` properties can override the default
   * `parent` and `orderby` values.
   * - Delegates request execution and error handling to `request()`.
   *
   * @example
   * const comments = await wordpressService.getComments({
   *   first: 20,
   *   where: {
   *     contentId: "123",
   *   },
   * });
   */
  getComments(variables: GetCommentsVariablesWP): Promise<GetCommentsResponseWP["data"]> {
    return this.gqlRequest<GetCommentsResponseWP['data']>('GetComments', GET_COMMENTS, {
      ...variables,
      first: pageSize(variables.first ?? undefined),
      where: {parent: 0, orderby: "COMMENT_DATE", ...variables.where},
    });
  }

  /**
   * **Create a WordPress comment**
   *
   * Submits a new comment to WordPress using the `CreateComment`
   * GraphQL operation.
   *
   * @param variables - GraphQL variables containing the comment data
   * required by the WordPress comment mutation.
   * @param client - Optional originating client metadata.
   * Includes the client's IP address and User-Agent when available.
   *
   * @returns {Promise<CreateCommentResponseWP["data"]["createComment"]>}
   * The created comment returned by the WordPress GraphQL API.
   *
   * @remarks
   * - **Client Metadata:** forwards the originating client IP and
   * User-Agent through custom HTTP headers.
   * - **IP Forwarding:** uses `X-LiveBid-Client-IP` to preserve the
   * original client IP instead of exposing the Core service IP as
   * the comment author's source.
   * - **User-Agent Forwarding:** uses `X-LiveBid-Client-User-Agent`
   * to preserve the originating client's browser information.
   * - **Optional Headers:** metadata headers are included only when
   * their corresponding values are available.
   * - **Request Execution:** delegates HTTP communication,
   * timeout handling, and error mapping to `request()`.
   * - Returns the `createComment` property from the GraphQL response.
   *
   * @example
   * const comment = await wordpressService.createComment(
   *   {
   *     // CreateCommentVariablesWP fields
   *   },
   *   {
   *     ip: "203.0.113.10",
   *     userAgent: "Mozilla/5.0",
   *   },
   * );
   */
  async createComment(variables: CreateCommentVariablesWP, client?: { ip?: string; userAgent?: string }): Promise<NonNullable<CreateCommentResponseWP['data']>['createComment'] | null | undefined> {
    // Without these, WordPress would see our own IP as the author of every comment.
    const headers: Record<string, string> = {};
    if (client?.ip) headers["X-LiveBid-Client-IP"] = client.ip;
    if (client?.userAgent) headers["X-LiveBid-Client-User-Agent"] = client.userAgent;

    const data = await this.gqlRequest<CreateCommentResponseWP['data']>(
      'CreateComment', CREATE_COMMENT, variables, headers,
    );

    return data?.createComment;
  }
}
