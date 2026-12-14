import z from "zod";
import {BaseEnvSchema, BaseGatewayAuthSchema} from "@live-bid/services/common";

export const EnvSchema = BaseGatewayAuthSchema
  .extend(BaseEnvSchema.shape)
  .extend({
    // App environments
    PORT: z.coerce.number().int().min(1).max(65535).default(3001),
    HOST: z.string().min(1).default("0.0.0.0"),
    BASE_URL: z.string().min(1).default("api"),
    API_VERSION: z.string().min(1).default("1"),
  }).refine(arg => arg.PORT !== arg.REDIS_PORT, {
    path: ['REDIS_PORT'],
    params: ['REDIS_PORT', 'PORT'],
    message: 'Redis port must be different from application port',
  });

export type EnvSchemaType = z.infer<typeof EnvSchema>;
