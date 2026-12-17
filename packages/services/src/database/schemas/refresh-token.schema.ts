import {
  uuid,
  index,
  jsonb,
  varchar,
  boolean,
  pgTable,
  timestamp,
  AnyPgColumn,
  uniqueIndex,
} from "drizzle-orm/pg-core";

import {user} from "./user.schema";
import {baseDrizzleTable} from "./common";
import {relations} from "drizzle-orm/relations";
import type {NormalizeClientInfoType} from "../../types";

export const refreshToken = pgTable(
  "refresh_tokens",
  {
    ...baseDrizzleTable,

    user_id: uuid("user_id")
      .notNull()
      .references(() => user.id, {onDelete: "cascade"}),

    token_hash: varchar("token_hash", {length: 64})
      .notNull(),

    is_revoked: boolean("is_revoked")
      .default(false)
      .notNull(),

    expires_at: timestamp("expires_at", {withTimezone: true})
      .notNull(),

    remember_me: boolean('remember_me')
      .default(false)
      .notNull(),

    replace_by_token_id: uuid("replace_by_token_id")
      .references((): AnyPgColumn => refreshToken.id, {onDelete: "set null"}),

    client_info: jsonb("client_info")
      .$type<NormalizeClientInfoType>(),
  },
  // Indexes
  (table) => [
    index("refresh_tokens_user_id_idx").on(table.user_id),
    index("refresh_tokens_expires_idx").on(table.expires_at),
    uniqueIndex('refresh_tokens_token_hash_unique').on(table.token_hash)
  ]
);

export type RefreshToken = typeof refreshToken.$inferSelect;

// noinspection JSUnusedGlobalSymbols
export const refreshTokenRelations = relations(refreshToken, ({one}) => ({
  user: one(user, {
    fields: [refreshToken.user_id],
    references: [user.id]
  }),

  replacedBy: one(refreshToken, {
    fields: [refreshToken.replace_by_token_id],
    references: [refreshToken.id],
    relationName: 'refresh_token_rotation'
  }),

  replaces: one(refreshToken, {
    fields: [refreshToken.id],
    references: [refreshToken.replace_by_token_id],
    relationName: 'refresh_token_rotation'
  }),
}));
