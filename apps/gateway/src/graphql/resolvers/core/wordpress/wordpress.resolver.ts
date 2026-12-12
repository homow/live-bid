import {
  GetPostsSchema,
  CreateWPCommentSchema,
  GetPostCommentsWPSchema,
  type GetPostsSchemaType,
  type CreateWPCommentSchemaType,
  type GetPostCommentsWPSchemaType,
} from "@live-bid/contracts/schemas";

import type {
  UserAccess,
  GetPostsResponseWP,
  GetPostsRequestServiceWP,
  GetTagsResponseServiceWP,
  GetPostResponseServiceWP,
  GetCommentsRequestService,
  GetCommentsResponseService,
  CreateWPCommentRequestService,
  CreateWPCommentResponseService,
  GetCategoriesResponseServiceWP,
} from "@live-bid/services/types";

import * as Inputs from './inputs';
import {firstValueFrom} from "rxjs";
import * as Outputs from './outputs';
import type {Request} from 'express';
import {Inject} from "@nestjs/common";
import * as Decorators from './decorators';
import {ZodPipe} from "@app/gateway/common/pipes";
import {ClientProxy} from "@nestjs/microservices";
import {UserRoleEnum} from "@live-bid/contracts/enums";
import {CORE_SERVICE_NAME} from "@live-bid/services/names";
import {WORDPRESS_PATTERNS} from "@live-bid/services/messages";
import {CurrentUser, Role} from "@app/gateway/common/decorators";
import {Args, Context, Mutation, Query, Resolver} from "@nestjs/graphql";

/**
 * # WordpressResolver
 *
 * GraphQL resolver for WordPress content operations.
 *
 * Acts as the gateway between GraphQL clients and the Core microservice,
 * delegating WordPress-related queries and mutations through the NestJS
 * `ClientProxy` transport.
 *
 * > **Note:** This resolver intentionally contains no WordPress API logic.
 * > All content fetching, caching, and error handling are owned by the
 * > Core service.
 *
 * ---
 *
 * ## Table of Contents
 *
 * - [Responsibilities](#responsibilities)
 * - [Exposed Queries](#exposed-queries)
 * - [Exposed Mutations](#exposed-mutations)
 * - [Examples](#examples)
 * - [See Also](#see-also)
 *
 * ---
 *
 * ## Responsibilities
 *
 * | Area | Details |
 * |---|---|
 * | **Transport** | Communicates with the Core microservice using `ClientProxy.send()`. |
 * | **Message Routing** | Uses `WORDPRESS_PATTERNS` to identify the target WordPress operation. |
 * | **Response Handling** | Converts returned RxJS Observables into Promises via `firstValueFrom()`. |
 * | **Input Validation** | Validates pagination, comment retrieval, and comment creation arguments using `GetPostsSchema`, `GetPostCommentsWPSchema`, and `CreateWPCommentSchema` through `ZodPipe`. |
 * | **Authorization** | Queries use `GetWPDecorators()`; the `createPostComment` mutation additionally requires `UserRoleEnum.USER` via `@Role()`. |
 * | **Separation of Concerns** | Contains no direct WordPress API communication or content-fetching logic; those responsibilities belong to the Core service. |
 *
 * ---
 *
 * ## Exposed Queries
 *
 * | Query | Arguments | Description |
 * |---|---|---|
 * | `post` | `slug: String` | Retrieves a WordPress post by its slug. |
 * | `posts` | `input: GetPostsInput` | Retrieves paginated WordPress posts with sorting options. |
 * | `postCategories` | — | Retrieves all WordPress categories. |
 * | `postTags` | — | Retrieves all WordPress tags. |
 * | `postComments` | `input: GetCommentsInput` | Retrieves paginated comments for a WordPress post. |
 *
 * ## Exposed Mutations
 *
 * | Mutation | Arguments | Description |
 * |---|---|---|
 * | `createPostComment` | `input: CreateCommentInput` | Creates a comment on a WordPress post. Requires `USER` role. |
 *
 * ---
 *
 * ## Examples
 *
 * ### Query: Get a post by slug
 *
 * ```graphql
 * query GetPost {
 *   post(slug: "getting-started") {
 *     id
 *     title
 *     content
 *   }
 * }
 * ```
 *
 * ### Query: Get paginated posts
 *
 * ```graphql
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
 * ```
 *
 * ### Query: Get categories
 *
 * ```graphql
 * query GetCategories {
 *   postCategories {
 *     databaseId
 *     name
 *     slug
 *     count
 *   }
 * }
 * ```
 *
 * ### Query: Get post comments
 *
 * ```graphql
 * query GetPostComments {
 *   postComments(input: {
 *     postId: 123
 *     page: 1
 *     limit: 10
 *     sortBy: desc
 *   }) {
 *     id
 *     author_name
 *     date
 *     content {
 *       rendered
 *     }
 *     first_reply_id
 *   }
 * }
 * ```
 *
 * ### Mutation: Create a post comment
 *
 * ```graphql
 * mutation CreatePostComment {
 *   createPostComment(input: {
 *     postId: 123
 *     content: "Great post!"
 *   }) {
 *     success
 *   }
 * }
 * ```
 *
 * ---
 *
 * ## See Also
 *
 * - Core service message handlers for `WORDPRESS_PATTERNS`
 * - {@link GetWPDecorators} — shared query decorators
 * - {@link ZodPipe} — schema-based input validation
 * - {@link UserRoleEnum} — role requirements for mutations
 *
 * @module WordpressResolver
 * @file WordPress GraphQL resolver
 * @since 1.0.0
 * @author Live Bid Platform Team
 * @see {@link https://docs.nestjs.com/graphql/quick-start NestJS GraphQL}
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
   * @returns {Promise<Outputs.GetPostOutput>} The WordPress post returned by the Core service.
   *
   * @remarks
   * - Sends a request using `WORDPRESS_PATTERNS.GET_POST`.
   * - The request is handled by the corresponding message handler
   *   in the Core microservice.
   * - Uses `firstValueFrom()` to resolve the response Observable into a Promise.
   * - Does not perform local post lookup, caching, or response transformation.
   * - If the requested post does not exist, the Core service throws a not-found exception.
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
   * parameters to the Core microservice using the configured message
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
   *   argument, whose GraphQL type is `Inputs.GetPostsInput`.
   * - **Validation:** Applies `GetPostsSchema` through `ZodPipe`
   *   before the resolver executes.
   * - **Authorization and Policies:** Applies the guards, interceptors,
   *   or other behavior configured by `GetWPDecorators()`.
   * - **Microservice Communication:** Sends the pagination payload to
   *   the Core microservice using `WORDPRESS_PATTERNS.GET_POSTS`.
   * - **Observable Handling:** Uses `firstValueFrom()` to convert the
   *   microservice response Observable into a Promise.
   * - **Type Compatibility:** Uses `satisfies GetPostsRequestServiceWP`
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

  /**
   * Retrieves paginated comments for a WordPress post.
   *
   * Forwards the validated comment query parameters to the Core microservice
   * and returns the corresponding WordPress comments.
   *
   * @param input - Comment pagination and sorting options, including the
   * WordPress post ID.
   *
   * @returns A promise resolving to an array of WordPress comments, including
   * author information, rendered content, avatar URLs, and the ID of the
   * first approved reply when available.
   *
   * @remarks
   * - **Transport:** Exposes the `postComments` GraphQL query.
   * - **Input Validation:** Validates the input using
   *   `GetPostCommentsWPSchema` through `ZodPipe`.
   * - **Filtering:** Retrieves only approved top-level comments.
   * - **Sorting:** Sorts comments by their creation date in ascending or
   *   descending order, according to `sortBy`.
   * - **Pagination:** Uses the provided `page` and `limit` values.
   * - **Microservice Communication:** Sends the request using
   *   `WORDPRESS_PATTERNS.GET_COMMENTS`.
   * - **Observable Handling:** Converts the response Observable into a
   *   Promise using `firstValueFrom()`.
   * - **Business Logic:** Delegates comment retrieval and WordPress API
   *   communication to the Core microservice.
   * - **Error Propagation:** Does not catch errors locally; validation
   *   and microservice errors propagate to the GraphQL execution layer.
   */
  @Decorators.GetWPDecorators()
  @Query(() => [Outputs.GetCommentsOutput], {name: 'postComments'})
  async comments(
    @Args(
      'input',
      {type: () => Inputs.GetCommentsInput},
      new ZodPipe(GetPostCommentsWPSchema)
    ) input: GetPostCommentsWPSchemaType
  ): Promise<Outputs.GetCommentsOutput[]> {
    return firstValueFrom<GetCommentsResponseService[]>(
      this.coreClient.send(
        WORDPRESS_PATTERNS.GET_COMMENTS,
        input satisfies GetCommentsRequestService
      )
    );
  }

  /**
   * **Create a comment on a WordPress post**
   *
   * Exposes the `createPostComment` GraphQL mutation, validates the input,
   * and forwards the comment payload to the Core microservice.
   *
   * @param input - Validated comment data containing the target post ID
   *   and comment content.
   * @param req - Express request used to forward the client IP and
   *   User-Agent.
   * @param user - Authenticated user providing role, ID, and display name.
   *
   * @returns The created comment returned by the Core service.
   *
   * @remarks
   * - Requires `UserRoleEnum.USER`.
   * - Validates input using `CreateWPCommentSchema` through `ZodPipe`.
   * - Sends the request using `WORDPRESS_PATTERNS.CREATE_COMMENT`.
   * - Forwards client metadata (`ip`, `userAgent`) so WordPress records
   *   the original author source instead of the Core service.
   * - Converts the response Observable into a Promise with
   *   `firstValueFrom()`.
   * - Errors from validation or the microservice propagate to the GraphQL
   *   execution layer.
   */
  @Role({
    requiredRole: UserRoleEnum.USER
  })
  @Mutation(() => Outputs.CreateCommentOutput, {name: 'createPostComment'})
  async comment(
    @Args(
      'input',
      {type: () => Inputs.CreateCommentInput},
      new ZodPipe(CreateWPCommentSchema)
    ) input: CreateWPCommentSchemaType,
    @Context('req') req: Request,
    @CurrentUser() user: UserAccess
  ): Promise<Outputs.CreateCommentOutput> {
    return firstValueFrom<CreateWPCommentResponseService>(
      this.coreClient.send(WORDPRESS_PATTERNS.CREATE_COMMENT, {
          commentOn: input.postId,
          content: input.content,
          ip: req.ip,
          userAgent: req.headers['user-agent'],
          role: user.role,
          livebidUserId: user.userId,
          displayName: user.display_name,
        } satisfies CreateWPCommentRequestService
      )
    );
  }
}
