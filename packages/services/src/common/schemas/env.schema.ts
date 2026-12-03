import z from 'zod';
import {NodeEnvSchema} from "@live-bid/contracts/schemas";

// Redis environments
const RedisPort = z
  .coerce
  .number()
  .int()
  .min(1)
  .max(65535)
  .default(6379);

const RedisHost = z
  .string()
  .min(1)
  .default("127.0.0.1");

const JwtSecret = z
  .string()
  .min(128);

const ClientUrl = z
  .url()
  .default('http://localhost:3000');

const clientName = z
  .string()
  .min(1)
  .default('Live Bid');

export const DatabaseUrlSchema = z
  .url({protocol: /^postgresql:$/})
  .refine((value) => {
    return new URL(value).pathname.length > 1;
  }, {
    message: "Database name is required",
  });

export const BaseEnvSchema = z.object({
  REDIS_PORT: RedisPort,
  REDIS_HOST: RedisHost,
  NODE_ENV: NodeEnvSchema,
});

export const BaseGatewayAuthSchema = BaseEnvSchema.extend({
  JWT_SECRET: JwtSecret,
  CLIENT_URL: ClientUrl,
  CLIENT_NAME: clientName,
});

export const BaseCoreAuthSchema = z.object({
  // Database
  DATABASE_URL: DatabaseUrlSchema,
  SERVICE_NAME: z.string().min(1),

  // Email environments
  EMAIL_SERVICE: z.string().min(1),
  EMAIL_USER: z.email(),
  EMAIL_PASS: z.string().min(1),
  EMAIL_FROM: z.string().min(1),
  EMAIL_REPLAY: z.email(),
  EMAIL_HOST: z.string().min(1),
  EMAIL_NON_CRITICAL_ENABLED: z
    .string()
    .min(1)
    .default('true')
    .transform((value) => value === "true"),
});
