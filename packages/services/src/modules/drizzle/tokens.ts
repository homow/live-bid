import type {InjectionToken, ModuleMetadata, OptionalFactoryDependency} from "@nestjs/common";

export const DRIZZLE_POOL = Symbol('DRIZZLE_POOL');
export const DRIZZLE_DB = Symbol('DRIZZLE_DB');
export const DRIZZLE_OPTIONS = Symbol('DRIZZLE_OPTIONS');

export interface DrizzleModuleOptions {
  connectionString: string;
  applicationName: string;
  schemas: Record<string, unknown>;
}

export interface DrizzleModuleAsyncOptions extends Pick<ModuleMetadata, 'imports'> {
  inject?: (InjectionToken | OptionalFactoryDependency)[];
  useFactory: (
    ...args: unknown[]
  ) => DrizzleModuleOptions | Promise<DrizzleModuleOptions>;
}
