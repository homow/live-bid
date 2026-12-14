import {type InjectionToken, ModuleMetadata, type OptionalFactoryDependency} from "@nestjs/common";

export interface EventBusOptions {
  host: string;
  port: number;
  db?: number;
}

export interface EventBusAsyncOptions extends Pick<ModuleMetadata, 'imports'> {
  inject?: (InjectionToken | OptionalFactoryDependency)[];
  useFactory: (
    ...args: unknown[]
  ) => EventBusOptions | Promise<EventBusOptions>;
}
