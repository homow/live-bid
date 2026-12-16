import type {MailerOptions} from "@nestjs-modules/mailer";
import type {InjectionToken, ModuleMetadata, OptionalFactoryDependency} from "@nestjs/common";

export const MAIL_OPTIONS = Symbol("MAIL_OPTIONS");

export interface MailServiceOptions {
  defaultFrom: string;
  defaultReplyTo: string;
  nonCriticalEnabled: boolean;
}

export interface MailModuleAsyncOptions extends Pick<ModuleMetadata, 'imports'> {
  inject?: (InjectionToken | OptionalFactoryDependency)[];

  useFactory: (
    ...args: unknown[]
  ) => MailerOptions | Promise<MailerOptions>;

  useMailOptions: (...args: unknown[]) =>
    | MailServiceOptions
    | Promise<MailServiceOptions>;
}
