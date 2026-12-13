import {USERS_EVENTS} from './users.event';
import type {UserIdPayload} from "./common.type";

export interface UsersEventsPayload {
  [USERS_EVENTS.USER_UPDATED]: UserIdPayload;
}
