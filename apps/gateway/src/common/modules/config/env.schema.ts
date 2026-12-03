import z from "zod";
import {NodeEnvSchema} from "@live-bid/contracts/schemas";

export const EnvSchema = z.object({
  // App environments
  PORT: z.coerce.number().int().min(1).max(65535).default(3001),
  HOST: z.string().min(1).default("0.0.0.0"),
  BASE_URL: z.string().min(1).default("api"),
  API_VERSION: z.string().min(1).default("1"),
  NODE_ENV: NodeEnvSchema,
  APPLICATION_NAME: z.string().min(1).default('Live Bid'),

  // Redis Environments
  REDIS_PORT: z.coerce.number().int().min(1).max(65535).default(6379),
  REDIS_HOST: z.string().min(1).default('127.0.0.1'),

  // Auth
  JWT_SECRET: z.string().min(128),

  // Client
  CLIENT_URL: z.url().default('http://localhost:3000'),
}).refine(arg => arg.PORT !== arg.REDIS_PORT, {
  path: ['REDIS_PORT'],
  params: ['REDIS_PORT', 'PORT'],
  message: 'Redis port must be different from application port',
});

export type EnvSchemaType = z.infer<typeof EnvSchema>;
