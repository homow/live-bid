import {AUTH_EVENTS} from "./auth.event";
import type {UserIdPayload} from "./common.type";

export interface AuthEventPayload {
  [AUTH_EVENTS.USER_REGISTERED]: UserIdPayload;
  [AUTH_EVENTS.USER_LOGGED_IN]: UserIdPayload;
}
