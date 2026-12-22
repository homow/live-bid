import {Pool} from "pg";
import {PinoLogger} from "nestjs-pino";
import {DRIZZLE_DB, DRIZZLE_POOL, type DrizzleDatabase} from "./tokens";
import {Inject, Injectable, OnModuleInit, OnModuleDestroy} from "@nestjs/common";

@Injectable()
export class DrizzleService implements OnModuleInit, OnModuleDestroy {
  constructor(
    private readonly logger: PinoLogger,
    @Inject(DRIZZLE_POOL) private readonly pool: Pool,
    @Inject(DRIZZLE_DB) private readonly database: DrizzleDatabase,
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
