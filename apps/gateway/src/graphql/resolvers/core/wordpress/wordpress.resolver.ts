import {firstValueFrom} from "rxjs";
import * as Inputs from './inputs';
import * as Outputs from './outputs';
import {Inject} from "@nestjs/common";
import * as Decorators from './decorators';
import {ZodPipe} from "@app/gateway/common/pipes";
import {ClientProxy} from "@nestjs/microservices";
import {Args, Query, Resolver} from "@nestjs/graphql";
import {CORE_SERVICE_NAME} from "@live-bid/services/names";
import {WORDPRESS_PATTERNS} from "@live-bid/services/messages";
import {GetPostsSchema, type GetPostsSchemaType, GetPostCommentsWPSchema, type GetPostCommentsWPSchemaType} from "@live-bid/contracts/schemas";
import {GetPostResponseServiceWP, GetPostsResponseWP, GetPostsRequestServiceWP, GetCategoriesResponseServiceWP, GetTagsResponseServiceWP, type GetCommentsRequestService, type GetCommentsResponseWP} from "@live-bid/services/types";

/**
 * **WordpressResolver**
 *
 * GraphQL resolver for WordPress content operations.
 *
 * Acts as the gateway between GraphQL clients and the Core microservice,
 * delegating WordPress-related queries through the NestJS `ClientProxy`
 * transport.
 *
 * @remarks
 * - **Transport:** Communicates with the Core microservice using
 *   `ClientProxy.send()`.
 * - **Message Routing:** Uses `WORDPRESS_PATTERNS` to identify the
 *   target WordPress operation.
 * - **Response Handling:** Converts the returned RxJS Observables into
 *   Promises using `firstValueFrom()`.
 * - **Input Validation:** Validates pagination and sorting arguments
 *   using `GetPostsSchema` through `ZodPipe`.
 * - **Separation of Concerns:** Contains no direct WordPress API
 *   communication or content-fetching logic; those responsibilities
 *   belong to the Core service.
 *
 * ### Exposed queries
 *
 * | Query | Arguments | Description |
 * |---|---|---|
 * | `post` | `slug: String` | Retrieves a WordPress post by its slug. |
 * | `posts` | `input: BasePaginationInputs` | Retrieves paginated WordPress posts with sorting options. |
 * | `categories` | — | Retrieves all WordPress categories. |
 * | `tags` | — | Retrieves all WordPress tags. |
 *
 * @example
 * query GetPost {
 *   post(slug: "getting-started") {
 *     id
 *     title
 *     content
 *   }
 * }
 *
 * @example
 * query GetPosts {
 *   posts(input: {
 *     page: 1
 *     limit: 20
 *     orderBy: updated_at
 *     sortBy: desc
 *   }) {
 *     posts {
 *       id
 *       title
 *     }
 *     pageInfo {
 *       total
 *       totalPages
 *     }
 *   }
 * }
 *
 * @example
 * query GetCategories {
 *   categories {
 *     databaseId
 *     name
 *     slug
 *     count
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
   * - If the requested post does not exist, the Core service throws a NotFound exception.
   *
   * @example
   * const post = await wordpressResolver.post("getting-started");
   */
  @Decorators.GetWPDecorators()
  @Query(() => Outputs.GetPostOutput)
  async post(
    @Args(
      'slug',
      {type: () => String},
    ) slug: string,
  ): Promise<Outputs.GetPostOutput> {
    return firstValueFrom<GetPostResponseServiceWP>(
      this.coreClient.send(
        WORDPRESS_PATTERNS.GET_POST,
        slug,
      )
    );
  }

  /**
   * Retrieves paginated WordPress posts through the GraphQL API.
   *
   * Exposes the `posts` GraphQL query and forwards the validated pagination
   * parameters to the WordPress microservice using the configured message
   * pattern. The microservice response is converted from an Observable
   * into a Promise before being returned to the GraphQL client.
   *
   * @param pagination - Pagination and sorting options received from the
   * GraphQL `input` argument.
   *
   * @returns {Promise<Outputs.GetPostsOutput>} The paginated posts and
   * their pagination metadata.
   *
   * @remarks
   * - **Transport:** Exposes a GraphQL query through NestJS code-first
   *   GraphQL using `@Query()`.
   * - **Input:** Receives pagination parameters through the `input`
   *   argument, whose GraphQL type is `BasePaginationInputs`.
   * - **Validation:** Applies `PaginationSchema` through `ZodPipe`
   *   before the resolver executes.
   * - **Authorization and Policies:** Applies the guards, interceptors,
   *   or other behavior configured by `GetWPDecorators()`.
   * - **Microservice Communication:** Sends the pagination payload to
   *   the WordPress microservice using `WORDPRESS_PATTERNS.GET_POSTS`.
   * - **Observable Handling:** Uses `firstValueFrom()` to convert the
   *   microservice response Observable into a Promise.
   * - **Type Compatibility:** Uses `satisfies PaginationSchemaType`
   *   to verify the payload's compile-time compatibility without
   *   changing its inferred type.
   * - **Business Logic:** Does not retrieve or paginate posts directly;
   *   these responsibilities are delegated to the WordPress service.
   * - **Error Propagation:** Does not catch errors locally. Validation
   *   failures and errors from the microservice propagate to the
   *   GraphQL execution layer.
   *
   * @example
   * // GraphQL query
   * query {
   *   posts(input: {
   *     page: 1
   *     limit: 20
   *     orderBy: updated_at
   *     sortBy: desc
   *   }) {
   *     posts {
   *       id
   *       title
   *     }
   *     pageInfo {
   *       total
   *       totalPages
   *     }
   *   }
   * }
   */
  @Decorators.GetWPDecorators()
  @Query(() => Outputs.GetPostsOutput)
  posts(
    @Args(
      'input',
      {type: () => Inputs.GetPostsInput},
      new ZodPipe(GetPostsSchema)
    ) pagination: GetPostsSchemaType
  ): Promise<Outputs.GetPostsOutput> {
    return firstValueFrom<GetPostsResponseWP>(
      this.coreClient.send(
        WORDPRESS_PATTERNS.GET_POSTS,
        pagination satisfies GetPostsRequestServiceWP
      )
    );
  }

  /**
   * **Retrieve WordPress categories**
   *
   * Forwards the request to the Core microservice and returns the
   * full list of WordPress categories.
   *
   * @returns {Promise<GetCategoriesResponseServiceWP>} The categories
   * returned by the Core service.
   *
   * @remarks
   * - Sends a request using `WORDPRESS_PATTERNS.GET_CATEGORIES`.
   * - Uses `firstValueFrom()` to resolve the response Observable.
   * - Delegates all WordPress communication and error handling
   *   to the Core microservice.
   * - Throws a NotFound exception if WordPress returns no categories.
   *
   * @example
   * const categories = await wordpressResolver.categories();
   */
  @Decorators.GetWPDecorators()
  @Query(() => [Outputs.GetCategoriesOutput], {name: 'postCategories'})
  categories(): Promise<GetCategoriesResponseServiceWP> {
    return firstValueFrom<GetCategoriesResponseServiceWP>(
      this.coreClient.send(
        WORDPRESS_PATTERNS.GET_CATEGORIES,
        '',
      )
    );
  }

  /**
   * Retrieve WordPress tags.
   *
   * Forwards the request to the Core microservice and returns
   * the list of WordPress tags.
   *
   * @returns {Promise<GetTagsResponseServiceWP>} The tags returned by the Core service.
   *
   * @remarks
   * - Sends a request using `WORDPRESS_PATTERNS.GET_TAGS`.
   * - Uses `firstValueFrom()` to resolve the response Observable.
   * - Delegates WordPress communication and error handling to the Core microservice.
   * - Throws a NotFound exception if WordPress returns no tags.
   *
   * @example
   * const tags = await wordpressResolver.tags();
   */
  @Decorators.GetWPDecorators()
  @Query(() => [Outputs.GetTagsOutput], {name: 'postTags'})
  tags(): Promise<GetTagsResponseServiceWP> {
    return firstValueFrom<GetTagsResponseServiceWP>(
      this.coreClient.send(
        WORDPRESS_PATTERNS.GET_TAGS,
        '',
      )
    );
  }

  @Decorators.GetWPDecorators()
  @Query(() => String, {name: 'postComments'})
  async comments(
    @Args(
      'input',
      {type: () => Inputs.GetCommentsInput},
      new ZodPipe(GetPostCommentsWPSchema)
    ) input: GetPostCommentsWPSchemaType
  ) {
    const result = await firstValueFrom<GetCommentsResponseWP[]>(
      this.coreClient.send(
        WORDPRESS_PATTERNS.GET_COMMENTS,
        input satisfies GetCommentsRequestService
      )
    );
    console.log(result);

    return 'comments';
  }
}
