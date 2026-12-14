import {AuthEventPayload} from './auth.event.type';
import {UsersEventsPayload} from './users.event.type';

export type AllAuthEventsType = AuthEventPayload & UsersEventsPayload;
