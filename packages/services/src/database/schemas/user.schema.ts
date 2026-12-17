import {sql} from "drizzle-orm";
import {wallet} from './wallet.schema';
import {baseDrizzleTable} from "./common";
import {relations} from "drizzle-orm/relations";
import {refreshToken} from "./refresh-token.schema";
import {UserRoleEnum} from "@live-bid/contracts/enums";
import {boolean, index, pgEnum, pgTable, varchar} from "drizzle-orm/pg-core";

export const userRoleEnum = pgEnum('user_role', UserRoleEnum);

export const user = pgTable(
  "users",
  {
    ...baseDrizzleTable,

    password: varchar("password", {length: 255})
      .notNull(),

    email: varchar("email", {length: 255})
      .notNull()
      .unique(),

    username: varchar("username", {length: 30})
      .unique(),

    is_active: boolean("is_active")
      .default(true)
      .notNull(),

    display_name: varchar("display_name", {length: 60})
      .notNull(),

    role: userRoleEnum('role')
      .notNull()
      .default(UserRoleEnum.USER),
  },
  (table) => [
    index("users_is_active_role")
      .on(table.is_active, table.role)
      // @formatter:off
      .where(sql`${table.is_active} = true`),
      // @formatter:on
  ],
);

export type User = typeof user.$inferSelect;

// noinspection JSUnusedGlobalSymbols
export const userRelations = relations(user, ({many, one}) => ({
  wallet: one(wallet),
  refreshTokens: many(refreshToken),
}));
