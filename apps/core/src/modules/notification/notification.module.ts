import {Module} from "@nestjs/common";
import {NotificationEventsListener} from './events';
import {NotificationService} from "./notification.service";

@Module({
  controllers: [
    NotificationEventsListener
  ],
  providers: [
    NotificationService
  ]
})
export class NotificationModule {}
