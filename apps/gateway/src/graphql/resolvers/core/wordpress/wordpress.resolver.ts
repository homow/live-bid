import {firstValueFrom} from "rxjs";
import * as Outputs from './outputs';
import {Inject} from "@nestjs/common";
import * as Decorators from './decorators';
import {ClientProxy} from "@nestjs/microservices";
import {Args, Query, Resolver} from "@nestjs/graphql";
import {CORE_SERVICE_NAME} from "@live-bid/services/names";
import {WORDPRESS_PATTERNS} from "@live-bid/services/messages";
import {GetPostResponseService, GetPostsResponseWP} from "@live-bid/services/types";
import {BasePaginationInputs} from "@app/gateway/common/inputs";
import {ZodPipe} from "@app/gateway/common/pipes";
import {PaginationSchema, type PaginationSchemaType} from "@live-bid/contracts/schemas";

/**
 * **WordpressResolver**
 *
 * GraphQL resolver for WordPress content operations.
 * Acts as the gateway between GraphQL clients and the Core microservice,
 * delegating WordPress-related queries through the NestJS `ClientProxy`
 * transport.
 *
 * @remarks
 * - **Transport:** communicates with the Core microservice using `ClientProxy.send()`.
 * - **Message Routing:** uses `WORDPRESS_MESSAGES` to identify the target operation.
 * - **Response Handling:** converts the returned RxJS Observable into a Promise
 *   using `firstValueFrom()`.
 * - **Separation of Concerns:** contains no direct WordPress API communication
 *   or content-fetching logic; those responsibilities belong to the Core service.
 *
 * ### Exposed queries
 *
 * | Query | Arguments | Description |
 * |---|---|---|
 * | `post` | `slug: String` | Retrieves a WordPress post by its slug. |
 *
 * @example
 * query GetPost {
 *   post(slug: "getting-started") {
 *     id
 *     title
 *     content
 *   }
 * }
 */
@Resolver()
export class WordpressResolver {
  constructor(
    @Inject(CORE_SERVICE_NAME) private readonly coreClient: ClientProxy,
  ) {}

  /**
   * **Retrieve a WordPress post by slug**
   *
   * Forwards the requested post slug to the Core microservice and
   * returns the corresponding WordPress post.
   *
   * @param slug - Unique URL slug identifying the requested WordPress post.
   *
   * @returns {Promise<PostWP>} The WordPress post returned by the Core service.
   *
   * @remarks
   * - Sends a request using `WORDPRESS_MESSAGES.GET_POST`.
   * - The request is handled by the corresponding message handler
   *   in the Core microservice.
   * - Uses `firstValueFrom()` to resolve the response Observable into a Promise.
   * - Does not perform local post lookup, caching, or response transformation.
   * - If the requested post does not exist, the underlying service may return `null`.
   *
   * @example
   * const post = await wordpressResolver.post("getting-started");
   */
  @Decorators.GetPostDecorators()
  @Query(() => Outputs.GetPostOutput)
  async post(
    @Args(
      'slug',
      {type: () => String},
    ) slug: string,
  ): Promise<Outputs.GetPostOutput> {
    return firstValueFrom<GetPostResponseService>(
      this.coreClient.send(
        WORDPRESS_PATTERNS.GET_POST,
        slug,
      )
    );
  }

  @Decorators.GetPostDecorators()
  @Query(() => [Outputs.GetPostsOutput])
  posts(
    @Args(
      'input',
      {type: () => BasePaginationInputs},
      new ZodPipe(PaginationSchema)
    ) pagination: PaginationSchemaType
  ): Promise<Outputs.GetPostsOutput[]> {
    return firstValueFrom<GetPostsResponseWP[]>(
      this.coreClient.send(
        WORDPRESS_PATTERNS.GET_POSTS,
        pagination satisfies PaginationSchemaType
      )
    );
  }
}
