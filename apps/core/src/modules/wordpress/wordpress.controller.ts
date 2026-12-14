import type {
  GetPostsResponseWP,
  GetCommentsResponseWP,
  GetPostResponseServiceWP,
  GetPostsRequestServiceWP,
  GetTagsResponseServiceWP,
  GetCommentsRequestService,
  CreateWPCommentRequestService,
  GetCategoriesResponseServiceWP, UpdateLivebidUsersResponseWP,
} from "@live-bid/services/types";

import {Controller} from "@nestjs/common";
import {WordpressService} from "./services";
import {PostIdTypeWP} from "@live-bid/services/enums";
import {WORDPRESS_PATTERNS} from "@live-bid/services/messages";
import {USERS_EVENTS, UsersEventsPayload} from "@live-bid/services/events";
import {EventPattern, MessagePattern, Payload} from "@nestjs/microservices";

/**
 * **WordpressController**
 *
 * Microservice controller responsible for handling WordPress-related
 * requests and user synchronization events received by the Core service.
 *
 * Acts as the message-handling layer between incoming microservice
 * messages and the `WordpressService`, delegating operations to the
 * appropriate service methods.
 *
 * @remarks
 * - **Transport:** Handles request-response messages through NestJS
 *   `@MessagePattern()` decorators and asynchronous events through
 *   `@EventPattern()`.
 * - **Message Routing:** Uses `WORDPRESS_PATTERNS` to identify
 *   WordPress content operations.
 * - **Event Routing:** Uses `USERS_EVENTS` to handle user update events
 *   that require synchronization with WordPress.
 * - **Delegation:** Forwards incoming payloads to `WordpressService`.
 * - **Separation of Concerns:** Does not communicate directly with the
 *   WordPress API or implement business logic.
 *
 * ### Handled messages
 *
 * | Message Pattern | Payload | Description |
 * |---|---|---|
 * | `GET_POST` | `string` | Retrieves a WordPress post by slug. |
 * | `GET_POSTS` | `GetPostsRequestServiceWP` | Retrieves paginated WordPress posts. |
 * | `GET_CATEGORIES` | — | Retrieves all WordPress categories. |
 * | `GET_TAGS` | — | Retrieves all WordPress tags. |
 * | `GET_COMMENTS` | `GetCommentsRequestService` | Retrieves paginated post comments. |
 * | `CREATE_COMMENT` | `CreateWPCommentRequestService` | Creates a comment on a WordPress post. |
 *
 * ### Handled events
 *
 * | Event Pattern | Payload | Description |
 * |---|---|---|
 * | `USER_UPDATED_WP` | `UsersEventsPayload['users.updated-wp']` | Synchronizes updated user information with the WordPress users table. |
 *
 * @example
 * // Incoming microservice message
 * {
 *   pattern: WORDPRESS_PATTERNS.GET_POST,
 *   data: "getting-started",
 * }
 *
 * @example
 * // Incoming user update event
 * {
 *   pattern: USERS_EVENTS.USER_UPDATED_WP,
 *   data: {
 *     livebid_user_id: "user-uuid",
 *     display_name: "Updated Name",
 *     avatar_url: null,
 *   },
 * }
 */
@Controller()
export class WordpressController {
  constructor(private readonly wordpressService: WordpressService) {}

  /**
   * **Handle a WordPress post retrieval request**
   *
   * Receives a post slug from the microservice transport layer
   * and delegates the lookup operation to `WordpressService`.
   *
   * @param slug - Unique URL slug identifying the requested WordPress post.
   *
   * @returns {Promise<GetPostResponseServiceWP>} The matching WordPress post.
   *
   * @remarks
   * - Listens for messages matching `WORDPRESS_PATTERNS.GET_POST`.
   * - Uses `PostIdTypeWP.SLUG` to explicitly identify the lookup strategy.
   * - Passes the slug as the post identifier to `WordpressService.getPost()`.
   * - Does not perform validation, HTTP requests, or response transformation.
   * - A missing post results in a not-found exception from the service.
   *
   * @example
   * const post = await wordpressService.getPost({
   *   idType: PostIdTypeWP.SLUG,
   *   id: "getting-started",
   * });
   */
  @MessagePattern(WORDPRESS_PATTERNS.GET_POST)
  getPost(
    @Payload() slug: string,
  ): Promise<GetPostResponseServiceWP> {
    return this.wordpressService.getPost({
      idType: PostIdTypeWP.SLUG,
      id: slug,
    });
  }

  /**
   * Handles requests to retrieve paginated WordPress posts.
   *
   * Listens for the `GET_POSTS` message pattern and delegates the request
   * to `WordpressService` using the supplied pagination and sorting parameters.
   *
   * @param pagination - Validated pagination and sorting options received
   * through the message payload.
   *
   * @returns {Promise<GetPostsResponseWP>} The retrieved posts and their
   * pagination metadata.
   *
   * @remarks
   * - **Transport:** Uses NestJS microservice message handling through
   *   `@MessagePattern()`.
   * - **Message Pattern:** Responds to `WORDPRESS_PATTERNS.GET_POSTS`.
   * - **Payload:** Receives pagination parameters through `@Payload()`.
   * - **Delegation:** Forwards the payload directly to
   *   `WordpressService.getPosts()`.
   * - **Business Logic:** Does not perform pagination, sorting, or data
   *   transformation itself; these responsibilities belong to the service.
   * - **Error Handling:** Propagates errors rejected by the service to the
   *   message handler's caller.
   *
   * @example
   * // Message payload
   * {
   *   page: 1,
   *   limit: 20,
   *   orderBy: BaseOrderByEnum.updated_at,
   *   sortBy: 'desc',
   * }
   *
   * // Returns
   * {
   *   posts: [...],
   *   pageInfo: {
   *     total: 100,
   *     totalPages: 5,
   *   },
   * }
   */
  @MessagePattern(WORDPRESS_PATTERNS.GET_POSTS)
  getPosts(
    @Payload() pagination: GetPostsRequestServiceWP,
  ): Promise<GetPostsResponseWP> {
    return this.wordpressService.getPosts(pagination);
  }

  /**
   * **Handle a WordPress categories retrieval request**
   *
   * Listens for category requests from the microservice transport
   * layer and delegates the operation to `WordpressService`.
   *
   * @returns {Promise<GetCategoriesResponseServiceWP>} The WordPress
   * categories returned by the service.
   *
   * @remarks
   * - Listens for messages matching `WORDPRESS_PATTERNS.GET_CATEGORIES`.
   * - Does not require a message payload.
   * - Delegates all WordPress communication and error handling
   *   to `WordpressService.getCategories()`.
   * - Propagates errors rejected by the service to the caller.
   *
   * @example
   * // Incoming microservice message
   * {
   *   pattern: WORDPRESS_PATTERNS.GET_CATEGORIES,
   * }
   */
  @MessagePattern(WORDPRESS_PATTERNS.GET_CATEGORIES)
  getCategories(): Promise<GetCategoriesResponseServiceWP> {
    return this.wordpressService.getCategories();
  }

  /**
   * Handles requests to retrieve WordPress tags.
   *
   * Listens for tag retrieval requests from the microservice
   * transport layer and delegates the operation to `WordpressService`.
   *
   * @returns {Promise<GetTagsResponseServiceWP>} The WordPress tags
   * returned by the service.
   *
   * @remarks
   * - **Transport:** Uses NestJS microservice message handling through
   *   `@MessagePattern()`.
   * - **Message Pattern:** Responds to `WORDPRESS_PATTERNS.GET_TAGS`.
   * - **Payload:** Does not require a message payload.
   * - **Delegation:** Forwards the request to `WordpressService.getTags()`.
   * - **Business Logic:** Does not communicate directly with WordPress
   *   or perform response transformation.
   * - **Error Handling:** Propagates errors rejected by the service
   *   to the message handler's caller.
   *
   * @example
   * // Incoming microservice message
   * {
   *   pattern: WORDPRESS_PATTERNS.GET_TAGS,
   * }
   *
   * // Returns
   * [
   *   {
   *     databaseId: 15,
   *     name: "account",
   *     slug: "account",
   *   },
   * ]
   */
  @MessagePattern(WORDPRESS_PATTERNS.GET_TAGS)
  getTags(): Promise<GetTagsResponseServiceWP> {
    return this.wordpressService.getTags();
  }

  /**
   * Handles requests to retrieve WordPress post comments.
   *
   * Receives pagination and sorting options through the GET_COMMENTS
   * message pattern and delegates comment retrieval to WordpressService.
   *
   * @param pagination - Comment retrieval and pagination options.
   * @returns A promise resolving to the requested page of WordPress comments.
   *
   * @see WordpressService.getComments
   */
  @MessagePattern(WORDPRESS_PATTERNS.GET_COMMENTS)
  getComments(
    @Payload() pagination: GetCommentsRequestService
  ): Promise<GetCommentsResponseWP> {
    return this.wordpressService.getComments(pagination);
  }

  /**
   * **Create a WordPress comment**
   *
   * Handles `CREATE_COMMENT` messages by forwarding the comment payload
   * to `WordpressService`.
   *
   * @param payload - Comment data including post ID, content, author
   *   metadata, and originating client information.
   *
   * @returns The created comment returned by the service.
   *
   * @remarks
   * - Listens for `WORDPRESS_PATTERNS.CREATE_COMMENT`.
   * - Delegates all WordPress communication and error handling to
   *   `WordpressService.createComment()`.
   * - Does not validate, transform, or persist data locally.
   */
  @MessagePattern(WORDPRESS_PATTERNS.CREATE_COMMENT)
  createComment(
    @Payload() payload: CreateWPCommentRequestService,
  ) {
    return this.wordpressService.createComment(payload);
  }

  /**
   * Synchronizes an updated Live Bid user with the WordPress users table.
   *
   * Receives user update events from the microservice event transport
   * and delegates the synchronization operation to `WordpressService`.
   *
   * @param payload - Updated user information containing the Live Bid user
   * identifier and optional profile fields.
   *
   * @returns A promise resolving to the result of the WordPress user
   * synchronization operation.
   *
   * @remarks
   * - **Event Pattern:** Listens for `USERS_EVENTS.USER_UPDATED_WP`.
   * - **Payload:** Receives `UsersEventsPayload['users.updated-wp']`.
   * - **Delegation:** Forwards the event payload to
   *   `WordpressService.updateLiveBidUser()`.
   * - **Synchronization:** Keeps the corresponding WordPress user record
   *   synchronized with the updated Live Bid profile.
   * - **Error Handling:** Propagates errors rejected by the service.
   *
   * @example
   * // Incoming event payload
   * {
   *   livebid_user_id: "user-uuid",
   *   display_name: "Updated Name",
   *   avatar_url: null,
   * }
   */
  @EventPattern(USERS_EVENTS.USER_UPDATED_WP)
  updateLiveBidUser(
    @Payload() payload: UsersEventsPayload['users.updated-wp']
  ): Promise<UpdateLivebidUsersResponseWP> {
    return this.wordpressService.updateLiveBidUser(payload);
  }
}
