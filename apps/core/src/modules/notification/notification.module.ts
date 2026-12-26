import {Module} from "@nestjs/common";
import * as Handlers from './handlers';
import * as EventsListeners from './events';
import {NotificationService} from "./notification.service";

@Module({
  controllers: [
    // Events Listeners
    EventsListeners.AuthEventsListener,

    // Handlers
    Handlers.AuthHandlers,
  ],
  providers: [
    NotificationService
  ]
})
export class NotificationModule {}
