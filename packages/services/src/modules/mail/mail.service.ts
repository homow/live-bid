import {PinoLogger} from "nestjs-pino";
import {Inject, Injectable} from '@nestjs/common';
import {MailerService} from "@nestjs-modules/mailer";
import {MAIL_OPTIONS, type MailServiceOptions} from "./mail.interface";

export interface PayloadEventEmail {
  html: string;
  text?: string;
  email: string;
  force?: boolean;
  subject?: string;
}

@Injectable()
export class MailService {
  constructor(
    private readonly logger: PinoLogger,
    private readonly mailer: MailerService,
    @Inject(MAIL_OPTIONS) private readonly options: MailServiceOptions
  ) {
    this.logger.setContext(MailerService.name);
  }

  // Check enabled email and send email
  async send({force = true, ...payload}: PayloadEventEmail) {
    if (!force && !this.options.nonCriticalEnabled) return;

    try {
      return await this.mailer.sendMail({
        to: payload.email,
        html: payload.html,
        text: payload.text,
        from: this.options.defaultFrom,
        subject: payload.subject,
        replyTo: this.options.defaultReplyTo,
      });
    } catch (err) {
      this.logger.error(
        {err, email: payload.email, subject: payload.subject},
        "Failed to send email",
      );
    }
  }
}
