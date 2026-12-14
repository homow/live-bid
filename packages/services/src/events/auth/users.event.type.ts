import {USERS_EVENTS} from './users.event';
import type {UserIdPayload} from "./common.type";
import type {LiveBidCommentAuthor} from "../../types";

export interface UsersEventsPayload {
  [USERS_EVENTS.USER_UPDATED]: UserIdPayload;
  [USERS_EVENTS.USER_UPDATED_WP]: Pick<LiveBidCommentAuthor, 'avatar_url' | 'display_name' | 'livebid_user_id'>;
}
