import {Pool} from "pg";
import {PinoLogger} from "nestjs-pino";
import {DRIZZLE_DB, DRIZZLE_POOL} from "./tokens";
import type {drizzle} from "drizzle-orm/node-postgres";
import {Inject, Injectable, OnModuleInit, OnModuleDestroy} from "@nestjs/common";

@Injectable()
export class DrizzleService implements OnModuleInit, OnModuleDestroy {
  constructor(
    private readonly logger: PinoLogger,
    @Inject(DRIZZLE_POOL) private readonly pool: Pool,
    @Inject(DRIZZLE_DB) private readonly database: ReturnType<typeof drizzle>,
  ) {
    this.logger.setContext(DrizzleService.name);
  }

  get db() {
    return this.database;
  }

  onModuleInit() {
    this.logger.info("Initializing PostgreSQL with Drizzle...");
  }

  async onModuleDestroy() {
    this.logger.debug("Closing PostgreSQL connection...");

    await this.pool.end();

    this.logger.info("PostgreSQL connection closed.");
  }
}
