import {Params} from 'nestjs-pino';
import * as crypto from "node:crypto";
import {IncomingMessage} from "node:http";
import {NodeEnvEnum} from '@live-bid/contracts/enums';
import {ACCESS_TOKEN_NAME, REFRESH_TOKEN_NAME} from '../../names';

export const createLoggerConfig = (nodeEnv: NodeEnvEnum): Params => {
  return {
    pinoHttp: {
      level: nodeEnv === NodeEnvEnum.production ? 'info' : 'debug',

      // ─────────────────────────────────────────────
      // Transport
      // ─────────────────────────────────────────────
      transport:
        nodeEnv === NodeEnvEnum.production
          ? undefined
          : {
            target: 'pino-pretty',
            options: {
              colorize: true,
              singleLine: true,
              levelFirst: true,
              translateTime: 'SYS:HH:MM:ss',
              ignore: 'pid,hostname',
              messageKey: 'msg',
              customColors:
                'trace:gray,debug:green,info:blue,warn:yellow,error:red,fatal:magenta',
            },
          },

      // ─────────────────────────────────────────────
      // Request ID
      // ─────────────────────────────────────────────
      genReqId: (req) =>
        req.headers['x-request-id']?.toString() ?? crypto.randomUUID(),

      // ─────────────────────────────────────────────
      // Security
      // ─────────────────────────────────────────────
      redact: {
        paths: [
          // HTTP
          'req.headers.authorization',
          'req.headers.cookie',
          'req.headers.set-cookie',

          // Generic body
          'req.body.password',
          'req.body.confirmPassword',
          'req.body.otp',
          'req.body.code',
          'req.body.token',
          'req.body.accessToken',
          'req.body.refreshToken',

          // GraphQL variables
          'req.body.variables.password',
          'req.body.variables.confirmPassword',
          'req.body.variables.otp',
          'req.body.variables.code',
          'req.body.variables.token',
          'req.body.variables.accessToken',
          'req.body.variables.refreshToken',

          `req.body.variables.${ACCESS_TOKEN_NAME}`,
          `req.body.variables.${REFRESH_TOKEN_NAME}`,
        ],
        censor: '[REDACTED]',
      },

      // ─────────────────────────────────────────────
      // HTTP logging
      // ─────────────────────────────────────────────
      autoLogging: {
        ignore: (req) => {
          const url = req.url?.split("?")[0];

          return (
            url === '/api/' ||
            url === '/api/health' ||
            url === '/graphql' ||
            req.method === 'OPTIONS'
          );
        }
      },

      // ─────────────────────────────────────────────
      // Error serialization
      // ─────────────────────────────────────────────
      serializers: {
        req: (req: IncomingMessage) => ({
          id: req.id,
          method: req.method,
          url: req.url,
        }),

        res: (res: { statusCode: number }) => ({
          statusCode: res.statusCode,
        }),

        err: (err: Error) => ({
          type: err.name,
          message: err.message,
          stack: err.stack,
        }),
      },

      // ─────────────────────────────────────────────
      // Base fields
      // ─────────────────────────────────────────────
      base: {
        service: 'gateway',
        environment: nodeEnv ?? NodeEnvEnum.development,
      },

      messageKey: 'msg',
    },
  };
};
