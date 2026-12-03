import z from "zod";
import ms from "ms";
import {BaseGatewayAuthSchema, DatabaseUrlSchema} from "@live-bid/services/common";

export const JwtExpiresSchema = z
  .string()
  .refine((value): value is ms.StringValue => {
    return Number.isFinite(ms(value as ms.StringValue));
  }, {
    error: "Invalid JWT_EXPIRES format",
  });

export const EnvSchema = BaseGatewayAuthSchema.extend({
  // JWT environments
  JWT_EXPIRES: JwtExpiresSchema,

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
  CLIENT_DASHBOARD_URL: z.url().default('http://127.0.0.1:3000/dashboard'),
  CLIENT_LOGIN_URL: z.url().default('http://127.0.0.1:3000/login'),
  CLIENT_FORGOT_PASSWORD_URL: z.url().default('http://127.0.0.1:3000/forgot-password'),
});

export type EnvSchemaType = z.infer<typeof EnvSchema>;
