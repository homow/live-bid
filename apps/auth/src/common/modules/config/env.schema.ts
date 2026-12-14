import z from "zod";
import ms from "ms";
import {BaseCoreAuthSchema, BaseEnvSchema, BaseGatewayAuthSchema} from "@live-bid/services/common";

export const JwtExpiresSchema = z
  .string()
  .refine((value): value is ms.StringValue => {
    return Number.isFinite(ms(value as ms.StringValue));
  }, {
    error: "Invalid JWT_EXPIRES format",
  });

export const EnvSchema = BaseGatewayAuthSchema
  .extend(BaseEnvSchema.shape)
  .extend(BaseCoreAuthSchema.shape)
  .extend({
    // JWT environments
    JWT_EXPIRES: JwtExpiresSchema.default('15m'),

    // Client Configs
    CLIENT_DASHBOARD_URL: z.url().default('http://127.0.0.1:3000/dashboard'),
    CLIENT_LOGIN_URL: z.url().default('http://127.0.0.1:3000/login'),
    CLIENT_FORGOT_PASSWORD_URL: z.url().default('http://127.0.0.1:3000/forgot-password'),
  });

export type EnvSchemaType = z.infer<typeof EnvSchema>;
