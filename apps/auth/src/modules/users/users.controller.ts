import type {
  SafeUser,
  FindOneUserRequestService,
  GetProfileResponseService,
  PublicProfileRequestService,
  FindManyUsersRequestService,
  UpdateProfileRequestService,
  PublicProfileResponseService,
} from "@live-bid/services/types";

import {UsersService} from "./services";
import {Controller} from "@nestjs/common";
import {USERS_PATTERNS} from "@live-bid/services/messages";
import {AUTH_EVENTS, USERS_EVENTS} from "@live-bid/services/events";
import {EventPattern, MessagePattern, Payload} from "@nestjs/microservices";

/**
 * **UsersController**
 *
 * Exposes user-related operations over the microservice transport layer.
 * This controller is the entry point for requests coming from the Gateway.
 *
 * @remarks
 * - Uses NestJS `@MessagePattern` (request/response) — not `@EventPattern` (fire-and-forget)
 * - Contains **no business logic**; delegates everything to `UsersService`
 * - Payloads are forwarded as-is; validation is expected at the Gateway edge
 */
@Controller()
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  /**
   * **Get a user's public profile**
   *
   * Resolves the publicly visible profile of a user by ID.
   *
   * @returns PublicProfileResponseService - The mapped public profile
   *
   * @remarks
   * - Thin pass-through to `UsersService.getPublicProfile`
   * - Sensitive fields are stripped inside the service layer, not here
   * - If the user does not exist, the service throws an RPC error (surfaced as `NOT_FOUND`)
   * @param payload
   */
  @MessagePattern(USERS_PATTERNS.PUBLIC_PROFILE)
  getPublicProfile(
    @Payload() payload: PublicProfileRequestService
  ): Promise<PublicProfileResponseService> {
    return this.usersService.getPublicProfile(payload);
  }

  /**
   * **Get the authenticated user's private profile**
   *
   * Resolves the full profile of the currently authenticated user,
   * including sensitive fields (email, phone, role, etc.) that are
   * never exposed through the public profile endpoint.
   *
   * @param userId - Authenticated user's UUIDv7 identifier
   * @returns PrivateProfileResponseService - The mapped private profile
   *
   * @remarks
   * - Thin pass-through to `UsersService.getMyProfile`
   * - The `userId` is expected to come from the validated JWT/session at the Gateway
   * - If the user does not exist, the service throws an RPC error (surfaced as `NOT_FOUND`)
   */
  @MessagePattern(USERS_PATTERNS.MY_PROFILE)
  getMyProfile(
    @Payload() userId: string
  ): Promise<GetProfileResponseService> {
    return this.usersService.getMyProfile(userId);
  }

  /**
   * **Update the authenticated user's profile.**
   *
   * Receives the update payload from the API Gateway and delegates
   * the operation to `UsersService.updateProfile`.
   *
   * @param input - Contains `userId` and `updatableData` (username, display_name).
   * @returns The fields that were actually updated.
   */
  @MessagePattern(USERS_PATTERNS.UPDATE_PROFILE)
  updateProfile(
    @Payload() input: UpdateProfileRequestService
  ) {
    return this.usersService.updateProfile(input);
  }

  /**
   * Handles incoming requests to retrieve a single user.
   *
   * @remarks
   * - Listens for messages matching `USERS_PATTERNS.FIND_ONE`.
   * - Delegates user lookup to `UsersService`.
   *
   * @param payload - User lookup criteria, including user ID, email, or username.
   * @returns A promise resolving to the matching user, excluding sensitive fields.
   */
  @MessagePattern(USERS_PATTERNS.FIND_ONE)
  findOne(
    @Payload() payload: FindOneUserRequestService
  ): Promise<SafeUser> {
    return this.usersService.findOne(payload);
  }

  /**
   * Handles incoming requests to retrieve a list of users.
   *
   * @remarks
   * - Listens for messages matching `USERS_PATTERNS.FIND_MANY`.
   * - Delegates filtering, sorting, and pagination to `UsersService`.
   *
   * @param payload - User list query parameters, including filters and pagination options.
   * @returns A promise resolving to the matching list of users, excluding sensitive fields.
   */
  @MessagePattern(USERS_PATTERNS.FIND_MANY)
  findMany(
    @Payload() payload: FindManyUsersRequestService
  ): Promise<SafeUser[]> {
    return this.usersService.findMany(payload);
  }

  @EventPattern(USERS_EVENTS.USER_UPDATED)
  handleUserUpdated() {
    this.usersService.invalidateUsersList();
  }

  @EventPattern(AUTH_EVENTS.USER_REGISTERED)
  handleUserRegistered() {
    this.usersService.invalidateUsersList();
  }
}
