import {
  RequirePostsWP,
  GetTagsResponseWP,
  GetPostResponseWP,
  GetPostsResponseWP,
  GetPostVariablesWP,
  GetCommentsRequireWP,
  GetCommentsResponseWP,
  CreateCommentResponseWP,
  GetCategoriesResponseWP,
  GetPostResponseServiceWP,
  GetTagsResponseServiceWP,
  UpdateLiveBidUserInputWP,
  GetPostsRequestServiceWP,
  CreateCommentVariablesWP,
  GetCommentsRequestService,
  UpdateLivebidUsersResponseWP,
  CreateWPCommentRequestService,
  GetCategoriesResponseServiceWP,
  CreateWPCommentResponseService,
} from "@live-bid/services/types";

import {Injectable} from "@nestjs/common";
import {ConfigService} from "@app/core/common/modules";
import {BaseOrderByEnum} from "@live-bid/contracts/enums";
import {WordpressApiService} from "./wordpress-api.service";
import {UsersEventsPayload} from "@live-bid/services/events";
import {AppException, throwNotFound} from "@live-bid/services/lib";
import {GET_POST, GET_CATEGORIES, GET_TAGS, CREATE_COMMENT} from "../document";

/**
 * **WordpressService**
 *
 * Provides application-level operations for retrieving, managing, and
 * synchronizing WordPress content and user data through the Core microservice.
 *
 * Delegates all external WordPress API communication to
 * {@link WordpressApiService}.
 *
 * @remarks
 * - **Responsibility:** Handles WordPress content operations including
 *   posts, categories, tags, comments, comment creation, and Live Bid user
 *   synchronization.
 * - **API Delegation:** Uses {@link WordpressApiService} for REST and GraphQL
 *   requests.
 * - **Content Management:** Retrieves posts, categories, tags, and comments,
 *   and supports comment creation through the WordPress GraphQL API.
 * - **User Synchronization:** Synchronizes Live Bid user profile information
 *   with the custom WordPress users table through the WordPress REST API.
 * - **Separation of Concerns:** Keeps application-level WordPress operations
 *   separate from HTTP communication, authentication, timeout handling,
 *   response parsing, and error processing.
 *
 * ### Supported operations
 *
 * | Method | API | Description |
 * |---|---|---|
 * | `getPosts` | REST | Retrieves paginated WordPress posts. |
 * | `getPost` | GraphQL | Retrieves a single post by its identifier. |
 * | `getCategories` | GraphQL | Retrieves WordPress categories. |
 * | `getTags` | GraphQL | Retrieves WordPress tags. |
 * | `getComments` | REST | Retrieves paginated approved comments for a post. |
 * | `createComment` | GraphQL | Creates a comment on a WordPress post. |
 * | `updateLiveBidUser` | REST | Synchronizes Live Bid user profile information with WordPress. |
 *
 * @see WordpressApiService
 */
@Injectable()
export class WordpressService {
  constructor(
    private readonly config: ConfigService,
    private readonly wordpressApiService: WordpressApiService,
  ) {}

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

    const path = `${this.config.wordpress.postsPath}?${params.toString()}`;

    const data = await this.wordpressApiService.httpRequest<
      RequirePostsWP[],
      {
        'x-wp-total': number | string;
        'x-wp-totalpages': number | string;
      }
    >({
      path,
      method: 'GET',
      operation: 'GetPosts',
      getHeaders: ['x-wp-total', 'x-wp-totalpages']
    });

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
    const data = await this.wordpressApiService.gqlRequest<GetPostResponseWP['data'], GetPostVariablesWP>({
      variables,
      query: GET_POST,
      operation: "GetPost",
    });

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
    const result = await this.wordpressApiService.gqlRequest<GetCategoriesResponseWP['data']>({
      query: GET_CATEGORIES,
      operation: 'GetCategories',
    });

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
    const result = await this.wordpressApiService.gqlRequest<GetTagsResponseWP['data']>({
      query: GET_TAGS,
      operation: "GetTags",
    });

    if (!result || !result.tags.nodes.length) throw new AppException({
      statusCode: 404,
      code: 'WP_TAGS_NOT_FOUND',
      message: 'No tags returned from WordPress',
    });

    return result.tags.nodes;
  }

  /**
   * Retrieves a paginated list of approved comments for a WordPress post,
   * including both top-level comments and their replies.
   *
   * Comments are fetched through the WordPress REST API and sorted by their
   * creation date. Each comment includes its parent comment ID, allowing
   * top-level comments and replies to be identified and grouped.
   *
   * @param pagination - Comment retrieval and pagination options.
   * @param pagination.postId - WordPress post ID.
   * @param pagination.page - Current page number (1-based).
   * @param pagination.limit - Maximum number of comments per page.
   * @param pagination.sortBy - Sort direction: 'asc' (oldest first) or 'desc' (newest first).
   *
   * @returns A promise resolving to an array of WordPress comments.
   */
  async getComments(
    {
      sortBy,
      limit,
      page,
      postId,
    }: GetCommentsRequestService
  ): Promise<GetCommentsResponseWP> {
    const params = new URLSearchParams({
      post: String(postId),
      status: 'approve',
      page: String(page),
      per_page: String(limit),
      orderby: 'date',
      order: String(sortBy),
      _fields: 'id,post,parent,content,date,author_name,livebid_author',
    });

    const path = `wp/v2/comments?${params.toString()}`;

    const result = await this.wordpressApiService
      .httpRequest<
        GetCommentsRequireWP[],
        {
          'x-wp-total': number | string;
          'x-wp-totalpages': number | string;
        }
      >({
        path,
        method: 'GET',
        operation: 'GetComments',
        getHeaders: ['x-wp-total', 'x-wp-totalpages'],
      });

    return {
      comments: result.body,
      pageInfo: {
        total: Number(result.headers["x-wp-total"] ?? 0),
        totalPages: Number(result.headers["x-wp-totalpages"] ?? 0)
      }
    };
  }

  /**
   * **Create a WordPress comment**
   *
   * Submits a new comment to WordPress using the `CreateComment`
   * GraphQL operation and returns the operation result.
   *
   * @param data - Comment payload containing the target post, content,
   * author information, and originating client metadata (`ip`,
   * `userAgent`).
   *
   * @returns {Promise<CreateWPCommentResponseService | undefined>}
   * An object with the `success` flag returned by the WordPress
   * GraphQL API, or `undefined` if the response is empty.
   *
   * @remarks
   * - **Client Metadata:** the originating client IP and User-Agent are
   *   extracted from `data` and forwarded via custom HTTP headers.
   * - **IP Forwarding:** uses `X-LiveBid-Client-IP` to preserve the
   *   original client IP instead of exposing the Core service IP as
   *   the comment author's source.
   * - **User-Agent Forwarding:** uses `X-LiveBid-Client-User-Agent`
   *   to preserve the originating client's browser information.
   * - **Optional Headers:** metadata headers are included only when
   *   their corresponding values are available.
   * - **Author Mapping:** maps `displayName` to the WordPress `author`
   *   field before sending.
   * - **Request Execution:** delegates GraphQL communication,
   *   timeout handling, and error mapping to
   *   `WordpressApiService.gqlRequest()`.
   * - **Response Extraction:** returns only the `success` flag from
   *   `createComment`.
   * - **Error Mapping:** any failure (including duplicate comments) is
   *   surfaced as `COMMENT_ALREADY_EXISTS` (409).
   *
   * @example
   * const result = await wordpressService.createComment({
   *   commentOn: 123,
   *   content: "Great post!",
   *   displayName: "Alice",
   *   ip: "203.0.113.10",
   *   userAgent: "Mozilla/5.0",
   * });
   *
   * // result?.success
   */
  async createComment(data: CreateWPCommentRequestService): Promise<CreateWPCommentResponseService | undefined> {
    const {userAgent, ip, ...others} = data;

    const variables: CreateCommentVariablesWP = {
      input: {
        ...others,
        author: others.displayName,
      }
    };

    // Without these, WordPress would see our own IP as the author of every comment.
    const headers: Record<string, string> = {};
    if (ip) headers["X-LiveBid-Client-IP"] = ip;
    if (userAgent) headers["X-LiveBid-Client-User-Agent"] = userAgent;

    try {
      const response =
        await this.wordpressApiService.gqlRequest<CreateCommentResponseWP['data'], CreateCommentVariablesWP>({
          variables,
          extraHeaders: headers,
          query: CREATE_COMMENT,
          operation: 'CreateComment',
        });

      return {success: response?.createComment.success};
    } catch {
      throw new AppException({
        statusCode: 409,
        code: 'COMMENT_ALREADY_EXISTS',
        message: 'You have already submitted this comment.',
      });
    }
  }

  /**
   * **Synchronize a Live Bid user profile with WordPress**
   *
   * Updates the corresponding user record in the custom WordPress users table
   * using the Live Bid user identifier.
   *
   * @param data - User profile information received from the user update event.
   * @param data.livebid_user_id - Unique Live Bid user identifier used to
   * locate the corresponding WordPress user record.
   * @param data.display_name - Updated user display name.
   * @param data.avatar_url - Updated user avatar URL.
   *
   * @returns {Promise<UpdateLivebidUsersResponseWP>} The response returned by
   * the WordPress REST API, containing the synchronization result and
   * updated user information.
   *
   * @remarks
   * - **Endpoint:** Sends a POST request to the configured WordPress users endpoint.
   * - **Identification:** Uses `livebid_user_id` to identify the corresponding
   *   user record.
   * - **Partial Updates:** Includes `display_name` and `avatar_url` only when
   *   their values are truthy.
   * - **Request Delegation:** Delegates HTTP communication, authentication,
   *   response parsing, and error handling to `WordpressApiService.httpRequest()`.
   * - **Response:** Returns the parsed WordPress API response.
   * - **Error Handling:** Propagates errors raised by `WordpressApiService`.
   *
   * @throws {AppException} 502 — WordPress returned an unsuccessful HTTP response.
   * @throws {AppException} 502 — WordPress communication failed or returned an invalid response.
   */
  async updateLiveBidUser({avatar_url, display_name, livebid_user_id}: UsersEventsPayload['users.updated-wp']): Promise<UpdateLivebidUsersResponseWP> {
    const path = this.config.wordpress.usersPath;

    const finalData: UpdateLiveBidUserInputWP = {livebid_user_id};

    if (avatar_url) {
      finalData.avatar_url = avatar_url;
    }

    if (display_name) {
      finalData.display_name = display_name;
    }

    const res = await this.wordpressApiService.httpRequest<UpdateLivebidUsersResponseWP, never, UpdateLiveBidUserInputWP>({
      path,
      method: 'POST',
      reqBody: finalData,
      operation: 'UpdateUserData',
    });

    return res.body;
  }
}
