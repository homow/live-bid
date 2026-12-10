import {PinoLogger} from "nestjs-pino";
import {AppException} from "@live-bid/services/lib";
import {ConfigService} from "@app/core/common/modules";
import {Injectable, OnModuleInit} from "@nestjs/common";
import type {HttpRequestResponseService, WordpressGqlOperation, WordpressHandleResponseParams, WordpressHttpOperation, WordpressResponse} from "@app/core/types/wordpress";

/**
 * Provides a centralized client for communicating with the WordPress API.
 *
 * Handles HTTP REST and GraphQL requests, authentication headers,
 * timeout enforcement, response parsing, and error normalization.
 *
 * @remarks
 * - **Dependency Injection:** Injected into `WordpressService` to
 *   handle external WordPress API communication.
 * - **GraphQL Requests:** Exposes `gqlRequest()` for executing
 *   GraphQL operations.
 * - **REST Requests:** Exposes `httpRequest()` for executing
 *   WordPress REST API requests.
 * - **Authentication:** Adds the configured shared secret to
 *   outgoing requests.
 * - **Error Handling:** Converts network, HTTP, JSON parsing,
 *   and GraphQL errors into application-level exceptions.
 * - **Configuration:** Validates the required WordPress endpoints
 *   and shared secret during module initialization.
 *
 * @see WordpressService
 */
@Injectable()
export class WordpressApiService implements OnModuleInit {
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
    this.logger.setContext(WordpressApiService.name);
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
      !this.config.wordpress.secret ||
      !this.config.wordpress.httpUrl ||
      !this.config.wordpress.graphqlUrl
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
  private async handleReqBody<T>(res: Response, operation: string): Promise<T> {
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
  private async handleResponse(params: WordpressHandleResponseParams): Promise<Response> {
    let res: Response;
    let url: string;

    const requestInit: globalThis.RequestInit = {
      headers: {
        "Content-Type": "application/json",
        ...(params.extraHeaders !== undefined ? params.extraHeaders : {}),
        "X-LiveBid-Secret": this.config.wordpress.secret,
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
  public async gqlRequest<TData>(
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
  public async httpRequest<
    TData,
    THeader extends Record<string, unknown> = Record<string, never>
  >(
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
}
