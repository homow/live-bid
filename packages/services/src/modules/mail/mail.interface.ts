import type {MailerOptions} from "@nestjs-modules/mailer";
import type {DynamicModule, ForwardReference, InjectionToken, ModuleMetadata, OptionalFactoryDependency, Type} from "@nestjs/common";

export const MAIL_OPTIONS = Symbol("MAIL_OPTIONS");

export interface MailServiceOptions {
  defaultFrom: string;
  defaultReplyTo: string;
  nonCriticalEnabled: boolean;
}

export interface MailModuleAsyncOptions extends Pick<ModuleMetadata, 'imports'> {
  imports?: (Type | DynamicModule | Promise<DynamicModule> | ForwardReference)[];

  inject?: (InjectionToken | OptionalFactoryDependency)[];

  useFactory: (
    ...args: unknown[]
  ) => MailerOptions | Promise<MailerOptions>;

  useMailOptions: (...args: unknown[]) =>
    | MailServiceOptions
    | Promise<MailServiceOptions>;
}
