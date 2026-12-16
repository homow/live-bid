import {Module} from "@nestjs/common";
import {NotificationEventsListener} from './events';

@Module({
  controllers: [
    NotificationEventsListener
  ]
})
export class NotificationModule {}
