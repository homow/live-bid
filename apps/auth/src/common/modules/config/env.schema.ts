import z from "zod";
import {BaseGatewayAuthSchema, DatabaseUrlSchema} from "@live-bid/services/common";

export const EnvSchema = BaseGatewayAuthSchema.extend({
  // JWT environments
  JWT_EXPIRES: z.string().min(1),

  // Database environments
  DATABASE_URL: DatabaseUrlSchema,
  SERVICE_NAME: z.string().min(1),

  // Email environments
  EMAIL_SERVICE: z.string().min(1),
  EMAIL_USER: z.email(),
  EMAIL_PASS: z.string().min(1),
  EMAIL_FROM: z.string().min(1),
  EMAIL_REPLAY: z.email(),
  EMAIL_HOST: z.string().min(1),

  // Email notifications
  EMAIL_NON_CRITICAL_ENABLED: z
    .string()
    .min(1)
    .default('true')
    .transform((value) => value === "true"),

  // Client Configs
  CLIENT_NAME: z.string().min(1),
  CLIENT_DASHBOARD_URL: z.url(),
  CLIENT_LOGIN_URL: z.url(),
  CLIENT_FORGOT_PASSWORD_URL: z.url(),
});

export type EnvSchemaType = z.infer<typeof EnvSchema>;
