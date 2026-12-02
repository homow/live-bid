import {Controller} from "@nestjs/common";
import {WordpressService} from "./wordpress.service";
import {PostIdTypeWP} from "@live-bid/services/enums";
import {MessagePattern, Payload} from "@nestjs/microservices";
import {WORDPRESS_PATTERNS} from "@live-bid/services/messages";
import {GetPostResponseService, GetPostsResponseWP} from "@live-bid/services/types";
import type {PaginationSchemaType} from "@live-bid/contracts/schemas";

/**
 * **WordpressController**
 *
 * Microservice message controller responsible for handling
 * WordPress-related requests received by the Core service.
 *
 * Acts as the message-handling layer between incoming microservice
 * requests and the `WordpressService`, translating message payloads
 * into service method arguments.
 *
 * @remarks
 * - **Transport:** listens for incoming messages through NestJS
 *   microservice message patterns.
 * - **Message Routing:** uses `WORDPRESS_MESSAGES` to identify
 *   the requested WordPress operation.
 * - **Delegation:** forwards content retrieval operations to `WordpressService`.
 * - **Separation of Concerns:** does not communicate directly with the
 *   WordPress GraphQL API or implement content-fetching logic.
 *
 * ### Handled messages
 *
 * | Message Pattern | Payload | Description |
 * |---|---|---|
 * | `GET_POST` | `string` | Retrieves a WordPress post by slug. |
 *
 * @example
 * // Incoming microservice message
 * {
 *   pattern: WORDPRESS_MESSAGES.GET_POST,
 *   data: "getting-started"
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
   * @returns {Promise<PostWP | null>} The matching WordPress post,
   * or `null` when no post exists for the supplied slug.
   *
   * @remarks
   * - Listens for messages matching `WORDPRESS_MESSAGES.GET_POST`.
   * - Uses `PostIdTypeWP.SLUG` to explicitly identify the lookup strategy.
   * - Passes the slug as the post identifier to `WordpressService.getPost()`.
   * - Does not perform validation, HTTP requests, or response transformation.
   * - A missing post is treated as a normal lookup result rather than an exception.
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
  ): Promise<GetPostResponseService> {
    return this.wordpressService.getPost({
      idType: PostIdTypeWP.SLUG,
      id: slug,
    });
  }

  @MessagePattern(WORDPRESS_PATTERNS.GET_POSTS)
  getPosts(
    @Payload() pagination: PaginationSchemaType,
  ): Promise<GetPostsResponseWP[]> {
    return this.wordpressService.getPosts(pagination);
  }
}
