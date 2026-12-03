import z from "zod";
import {NodeEnvSchema} from "@live-bid/contracts/schemas";

export const EnvSchema = z.object({
  // App environments
  PORT: z.coerce.number().int().min(1).max(65535).default(3001),
  HOST: z.string().min(1),
  BASE_URL: z.string().min(1),
  API_VERSION: z.string().min(1),
  NODE_ENV: NodeEnvSchema,
  APP_URL: z.url(),
  APPLICATION_NAME: z.string().min(1),

  // Redis Environments
  REDIS_PORT: z.coerce.number().int().min(1).max(65535).default(6379),
  REDIS_HOST: z.string().min(1).default('127.0.0.1'),

  JWT_SECRET: z.string().min(128),
}).refine(arg => arg.PORT !== arg.REDIS_PORT, {
  message: 'Redis port must be different from application port',
  params: ['REDIS_PORT', 'PORT'],
  path: ['REDIS_PORT'],
});

export type EnvSchemaType = z.infer<typeof EnvSchema>;
