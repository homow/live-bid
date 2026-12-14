import {MailService} from "./mail.service";
import {MailerModule} from "@nestjs-modules/mailer";
import {Module, Global, DynamicModule} from "@nestjs/common";
import {type MailModuleAsyncOptions, MAIL_OPTIONS} from './mail.interface';

@Global()
@Module({})
export class MailModule {
  // noinspection JSUnusedGlobalSymbols
  static forRootAsync(options: MailModuleAsyncOptions): DynamicModule {
    return {
      global: true,
      module: MailModule,
      imports: [
        ...(options.imports ?? []),
        MailerModule.forRootAsync({
          inject: options.inject ?? [],
          imports: options.imports ?? [],
          useFactory: options.useFactory,
        }),
      ],
      providers: [
        {
          provide: MAIL_OPTIONS,
          inject: options.inject ?? [],
          useFactory: options.useMailOptions,
        },
        MailService,
      ],
      exports: [MailService],
    };
  }
}
