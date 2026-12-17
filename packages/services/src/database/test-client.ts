import {Pool} from "pg";
import * as schema from "./schemas";
import {drizzle} from "drizzle-orm/node-postgres";
import {ONE_MINUTE_MS, ONE_SECOND_MS} from "../lib";

const pool = new Pool({
  connectionString: process.env.TEST_DATABASE_URL,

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
});

export const testDb = drizzle(pool, {
  schema,
});

export {pool};
