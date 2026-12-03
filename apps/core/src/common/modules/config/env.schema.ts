import z from "zod";
import {BaseCoreAuthSchema, BaseEnvSchema} from "@live-bid/services/common";

export const EnvSchema = BaseEnvSchema
  .extend(BaseCoreAuthSchema.shape)
  .extend({
    WORDPRESS_GRAPHQL_URL: z.url(),
    WORDPRESS_HTTP_URL: z.url(),
    WORDPRESS_API_SECRET: z.string().min(64),
  });

export type EnvSchemaType = z.infer<typeof EnvSchema>;
