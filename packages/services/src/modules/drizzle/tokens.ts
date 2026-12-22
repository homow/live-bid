import * as schemas from "../../database/schemas";
import type {NodePgDatabase} from "drizzle-orm/node-postgres";
import type {InjectionToken, ModuleMetadata, OptionalFactoryDependency} from "@nestjs/common";

export const DRIZZLE_POOL = Symbol('DRIZZLE_POOL');
export const DRIZZLE_DB = Symbol('DRIZZLE_DB');
export const DRIZZLE_OPTIONS = Symbol('DRIZZLE_OPTIONS');

export type DrizzleSchema = typeof schemas;
export type DrizzleDatabase = NodePgDatabase<DrizzleSchema>;

type DatabaseQuery = DrizzleDatabase["query"]['refreshToken'];

export interface DrizzleModuleOptions {
  connectionString: string;
  applicationName: string;
  schemas: DrizzleSchema;
}

export interface DrizzleModuleAsyncOptions extends Pick<ModuleMetadata, 'imports'> {
  inject?: (InjectionToken | OptionalFactoryDependency)[];
  useFactory: (
    ...args: unknown[]
  ) => DrizzleModuleOptions | Promise<DrizzleModuleOptions>;
}
