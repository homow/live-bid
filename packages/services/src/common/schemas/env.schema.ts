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

export const BaseGatewayAuthSchema = z.object({
  REDIS_PORT: RedisPort,
  REDIS_HOST: RedisHost,
  JWT_SECRET: JwtSecret,
  NODE_ENV: NodeEnvSchema,
  CLIENT_URL: ClientUrl,
  CLIENT_NAME: clientName,
});
