import type {
  RequirePostsWP,
  GetTagsResponseWP,
  GetPostResponseWP,
  GetPostsResponseWP,
  GetPostVariablesWP,
  GetCommentsResponseWP,
  GetCommentsVariablesWP,
  CreateCommentResponseWP,
  GetCategoriesResponseWP,
  CreateCommentVariablesWP,
  GetPostResponseServiceWP,
  GetTagsResponseServiceWP,
  GetPostsRequestServiceWP,
  GetCategoriesResponseServiceWP,
} from "@live-bid/services/types";

import {Injectable} from "@nestjs/common";
import {BaseOrderByEnum} from "@live-bid/contracts/enums";
import {GET_POST, GET_CATEGORIES, GET_TAGS} from "../document";
import {AppException, throwNotFound} from "@live-bid/services/lib";
import {CREATE_COMMENT, GET_COMMENTS} from "../wordpress.document";
import {WordpressApiService} from "@app/core/modules/wordpress/services/wordpress-api.service";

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
 * Provides application-level operations for retrieving and managing
 * WordPress content through the Core microservice.
 *
 * Delegates all external WordPress API communication to
 * {@link WordpressApiService}.
 *
 * @remarks
 * - **Responsibility:** Handles WordPress content operations including
 *   posts, categories, tags, and comments.
 * - **API Delegation:** Uses `WordpressApiService` for REST and GraphQL
 *   requests.
 * - **Separation of Concerns:** Keeps content-related operations separate
 *   from HTTP communication, authentication, timeout handling, and
 *   response processing.
 * - **Pagination:** Normalizes comment page sizes using `pageSize()`.
 *
 * ### Supported operations
 *
 * | Method | API | Description |
 * |---|---|---|
 * | `getPosts` | REST | Retrieves paginated WordPress posts. |
 * | `getPost` | GraphQL | Retrieves a single post by its identifier. |
 * | `getCategories` | GraphQL | Retrieves WordPress categories. |
 * | `getTags` | GraphQL | Retrieves WordPress tags. |
 * | `getComments` | GraphQL | Retrieves paginated post comments. |
 * | `createComment` | GraphQL | Creates a comment on a WordPress post. |
 */
@Injectable()
export class WordpressService {
  constructor(private readonly wordpressApiService: WordpressApiService) {}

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
   * - **Request Delegation:** Delegates HTTP communication and response
   *   processing to `WordpressApiService.httpRequest()`.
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
  async getPosts({page, limit, orderBy, sortBy, categories, tags}: GetPostsRequestServiceWP): Promise<GetPostsResponseWP> {
    const params = new URLSearchParams({
      page: String(page),
      per_page: String(limit),
      orderby: String(orderBy === BaseOrderByEnum.updated_at ? 'modified' : 'date'),
      order: String(sortBy),
      ...(categories && {categories}),
      ...(tags && {tags})
    });

    const path = `livebid/v1/posts?${params.toString()}`;

    const data = await this.wordpressApiService.httpRequest<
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
   * @returns {Promise<GetPostResponseServiceWP>} The matching WordPress post.
   *
   * @remarks
   * - **Identifier:** Supports the identifier strategies defined by
   *   `GetPostVariablesWP`.
   * - **Request Delegation:** Delegates GraphQL communication and response
   *   processing to `WordpressApiService.gqlRequest()`.
   * - **Response Extraction:** Returns the `post` property from the response.
   * - **Missing Post:** Throws a not-found exception when no post is returned.
   *
   * @throws {AppException} 404 — The requested post was not found.
   */
  async getPost(variables: GetPostVariablesWP): Promise<GetPostResponseServiceWP> {
    const data = await this.wordpressApiService.gqlRequest<GetPostResponseWP['data']>('GetPost', GET_POST, variables);

    const post = data?.post;
    if (!post) throwNotFound('Post', 'slug');

    return post;
  }

  /**
   * **Retrieve WordPress categories**
   *
   * Fetches the available categories from WordPress using
   * the `GetCategories` GraphQL operation.
   *
   * @returns {Promise<GetCategoriesResponseServiceWP>} An array of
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
  async getCategories(): Promise<GetCategoriesResponseServiceWP> {
    const result = await this.wordpressApiService.gqlRequest<GetCategoriesResponseWP['data']>('GetCategories', GET_CATEGORIES);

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
   * @returns {Promise<GetTagsResponseServiceWP>} An array of WordPress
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
  async getTags(): Promise<GetTagsResponseServiceWP> {
    const result = await this.wordpressApiService.gqlRequest<GetTagsResponseWP['data']>('GetTags', GET_TAGS);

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
   *   the `COMMENT_DATE` ordering field configured by this query.
   * - Caller-provided `where` properties can override the default
   *   `parent` and `orderby` values.
   * - Delegates GraphQL communication and error handling to
   *   `WordpressApiService.gqlRequest()`.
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
    return this.wordpressApiService.gqlRequest<GetCommentsResponseWP['data']>('GetComments', GET_COMMENTS, {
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
   *   User-Agent through custom HTTP headers.
   * - **IP Forwarding:** uses `X-LiveBid-Client-IP` to preserve the
   *   original client IP instead of exposing the Core service IP as
   *   the comment author's source.
   * - **User-Agent Forwarding:** uses `X-LiveBid-Client-User-Agent`
   *   to preserve the originating client's browser information.
   * - **Optional Headers:** metadata headers are included only when
   *   their corresponding values are available.
   * - **Request Execution:** delegates GraphQL communication,
   *   timeout handling, and error mapping to
   *   `WordpressApiService.gqlRequest()`.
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

    const data = await this.wordpressApiService.gqlRequest<CreateCommentResponseWP['data']>(
      'CreateComment', CREATE_COMMENT, variables, headers,
    );

    return data?.createComment;
  }
}
