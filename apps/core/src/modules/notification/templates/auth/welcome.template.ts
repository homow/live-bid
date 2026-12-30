import {Injectable} from "@nestjs/common";
import {ConfigService} from "@nestjs/config";
import {buildEmailHtml} from "@live-bid/services/lib";
import {AUTH_EVENTS, type AuthEventPayload} from "@live-bid/services/events";

@Injectable()
export class AuthTemplate {
  constructor(private readonly config: ConfigService) {}

  userRegistered({userEmail, clientInfo}: AuthEventPayload[typeof AUTH_EVENTS.USER_REGISTERED]) {
    const title = `Welcome to ${this.config.getOrThrow('CLIENT_NAME')}`;

    const html = buildEmailHtml({
      title,
      clientInfo,
      contentName: 'login',
      extra: {
        titleText: title,
        messageText: "Your account has been successfully created.",
        dashboardLink: this.config.getOrThrow('CLIENT_DASHBOARD_URL'),
      }
    });
  }
}
