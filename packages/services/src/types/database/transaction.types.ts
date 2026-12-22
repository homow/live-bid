import {PgTransaction} from "drizzle-orm/pg-core";
import {ExtractTablesWithRelations} from "drizzle-orm";
import {NodePgQueryResultHKT} from "drizzle-orm/node-postgres";
import type {DrizzleSchema} from "../../modules/drizzle/tokens";

type DrizzleTransactionType = PgTransaction<
  NodePgQueryResultHKT,
  DrizzleSchema,
  ExtractTablesWithRelations<DrizzleSchema>
>;

export type DrizzleTransaction = DrizzleTransactionType;
