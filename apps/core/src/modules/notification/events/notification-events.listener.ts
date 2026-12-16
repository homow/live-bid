import {Controller} from "@nestjs/common";
import {EventPattern, Payload} from "@nestjs/microservices";
import {AUTH_EVENTS, type AuthEventPayload} from "@live-bid/services/events";

@Controller()
export class NotificationEventsListener {
  @EventPattern(AUTH_EVENTS.USER_LOGGED_IN)
  onUserLoggedIn(
    @Payload() payload: AuthEventPayload[typeof AUTH_EVENTS.USER_LOGGED_IN],
  ) {
    console.log("Received: ", payload.userId);
  }
}
