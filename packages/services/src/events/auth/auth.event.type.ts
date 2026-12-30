import {AUTH_EVENTS} from "./auth.event";
import type {UserIdPayload, UserRegisteredPayload} from "./payloads";

export interface AuthEventPayload {
  [AUTH_EVENTS.USER_LOGGED_IN]: UserIdPayload;
  [AUTH_EVENTS.USER_REGISTERED]: UserRegisteredPayload;
}
