import {Pool} from 'pg';
import {drizzle} from 'drizzle-orm/node-postgres';
import {DrizzleService} from "./drizzle.service";
import {ONE_MINUTE_MS, ONE_SECOND_MS} from "../../lib";
import {DynamicModule, Global, Module} from "@nestjs/common";
import {DRIZZLE_DB, DRIZZLE_OPTIONS, DRIZZLE_POOL, DrizzleModuleAsyncOptions, DrizzleModuleOptions, type DrizzleSchema} from './tokens';

@Global()
@Module({})
export class DrizzleModule {
  // noinspection JSUnusedGlobalSymbols
  static forRootAsync(options: DrizzleModuleAsyncOptions): DynamicModule {
    return {
      module: DrizzleModule,
      imports: options.imports ?? [],
      providers: [
        {
          provide: DRIZZLE_OPTIONS,
          inject: options.inject ?? [],
          useFactory: options.useFactory,
        },
        {
          provide: DRIZZLE_POOL,
          inject: [DRIZZLE_OPTIONS],
          useFactory: (options: DrizzleModuleOptions) => new Pool({
            connectionString: options.connectionString,
            application_name: options.applicationName,

            // Pool Size
            min: 2,
            max: 60,

            // Connection Lifecycle
            idleTimeoutMillis: ONE_MINUTE_MS * 5,
            connectionTimeoutMillis: ONE_SECOND_MS * 5,

            // Query Timeouts
            query_timeout: ONE_SECOND_MS * 12,
            statement_timeout: ONE_SECOND_MS * 10,
            idle_in_transaction_session_timeout: ONE_SECOND_MS * 30,
          }),
        },
        {
          provide: DRIZZLE_DB,
          inject: [DRIZZLE_OPTIONS, DRIZZLE_POOL],
          useFactory: (options: DrizzleModuleOptions, pool: Pool) => drizzle<DrizzleSchema>(pool, {
            schema: options.schemas,
          }),
        },
        DrizzleService
      ],
      exports: [DrizzleService],
    };
  }
}
