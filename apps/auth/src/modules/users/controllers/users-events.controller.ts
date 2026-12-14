import {UsersService} from "../services";
import {Controller} from "@nestjs/common";
import {EventPattern, Payload} from "@nestjs/microservices";
import {AUTH_EVENTS, USERS_EVENTS, UsersEventsPayload} from "@live-bid/services/events";

/**
 * Handles user-related events and keeps user caches in sync.
 */
@Controller()
export class UsersEventsController {
  constructor(private readonly usersService: UsersService) {}

  /**
   * Invalidates the users list and the updated user's cache.
   */
  @EventPattern(USERS_EVENTS.USER_UPDATED)
  async handleUserUpdated(
    @Payload() payload: UsersEventsPayload['users.updated']
  ) {
    this.usersService.invalidateUsersList();
    await this.usersService.removeOneUserCache(payload.userId);
  }

  /**
   * Invalidates the users list when a new user is registered.
   */
  @EventPattern(AUTH_EVENTS.USER_REGISTERED)
  handleUserRegistered() {
    this.usersService.invalidateUsersList();
  }
}
