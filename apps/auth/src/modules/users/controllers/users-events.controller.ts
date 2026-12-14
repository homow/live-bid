import {UsersService} from "../services";
import {Controller} from "@nestjs/common";
import {EventPattern, Payload} from "@nestjs/microservices";
import {AUTH_EVENTS, USERS_EVENTS, UsersEventsPayload} from "@live-bid/services/events";

@Controller()
export class UsersEventsController {
  constructor(private readonly usersService: UsersService) {}

  @EventPattern(USERS_EVENTS.USER_UPDATED)
  async handleUserUpdated(
    @Payload() payload: UsersEventsPayload['users.updated']
  ) {
    this.usersService.invalidateUsersList();
    await this.usersService.removeOneUserCache(payload.userId);
  }

  @EventPattern(AUTH_EVENTS.USER_REGISTERED)
  handleUserRegistered() {
    this.usersService.invalidateUsersList();
  }
}
