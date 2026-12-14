import z from "zod";
import {BaseCoreAuthSchema, BaseEnvSchema} from "@live-bid/services/common";

export const EnvSchema = BaseEnvSchema
  .extend(BaseCoreAuthSchema.shape)
  .extend({
    WORDPRESS_GRAPHQL_URL: z.url(),
    WORDPRESS_HTTP_URL: z.url(),
    WORDPRESS_API_SECRET: z.string().min(64),
    WORDPRESS_URL_LIVEBID_POSTS_PATH: z.string().min(1),
    WORDPRESS_URL_LIVEBID_USERS_PATH: z.string().min(1),
  });

export type EnvSchemaType = z.infer<typeof EnvSchema>;
