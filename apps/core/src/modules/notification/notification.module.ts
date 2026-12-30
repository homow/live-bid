import {Module} from "@nestjs/common";
import * as Channels from './channels';
import * as Listeners from './listeners';
import {NotificationService} from "./notification.service";

@Module({
  controllers: [
    // Events listeners in services
    Listeners.AuthListener,

    // Channels
    Channels.EmailChannel
  ],
  providers: [
    NotificationService
  ]
})
export class NotificationModule {}
