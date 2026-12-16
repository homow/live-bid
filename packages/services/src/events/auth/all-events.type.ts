import type {AuthEventPayload} from './auth.event.type';
import type {UsersEventsPayload} from './users.event.type';

export type AllAuthEventsType = AuthEventPayload & UsersEventsPayload;
