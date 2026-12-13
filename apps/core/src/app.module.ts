import * as Modules from './modules';
import {Module} from '@nestjs/common';
import {LoggerModule} from "nestjs-pino";
import {CacheModule} from "@live-bid/services/cache";
import {NodeEnvEnum} from "@live-bid/contracts/enums";
import {EVENT_BUS_NAME} from "@live-bid/services/names";
import {createLoggerConfig} from "@live-bid/services/lib";
import {ClientsModule, Transport} from "@nestjs/microservices";
import * as drizzleSchemas from "@live-bid/services/database/schema";
import {DrizzleModule, MailModule} from "@live-bid/services/modules";
import {ConfigService, ConfigModule} from "@app/core/common/modules";

//noinspection DuplicatedCode
@Module({
  imports: [
    // Env Config Module
    ConfigModule,

    // Config for event between microservices
    ClientsModule.registerAsync({
      isGlobal: true,
      clients: [
        {
          name: EVENT_BUS_NAME,
          inject: [ConfigService],
          useFactory: (config: ConfigService) => ({
            transport: Transport.REDIS,
            options: {
              host: config.redis.host,
              port: config.redis.port,
              retryAttempts: 5,
              retryDelay: 1000,
            }
          })
        }
      ]
    }),

    // Logger Config
    LoggerModule.forRootAsync({
      inject: [ConfigService],
      imports: [ConfigModule],
      useFactory: (config: ConfigService) => {
        const nodeEnv = config.app.nodeEnv;
        if (nodeEnv === NodeEnvEnum.production) return {};
        return createLoggerConfig(nodeEnv);
      }
    }),

    // Cache Module
    CacheModule,

    // Drizzle Module
    DrizzleModule.forRootAsync({
      inject: [ConfigService],
      imports: [ConfigModule],
      useFactory: (config: ConfigService) => ({
        schemas: drizzleSchemas,
        connectionString: config.db.url,
        applicationName: config.db.serviceName
      })
    }),

    // Mail Module
    MailModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        transport: {
          host: config.email.host,
          service: config.email.service,
          secure: config.app.nodeEnv === NodeEnvEnum.production,
          port: 587,
          tls: {
            rejectUnauthorized: false,
          },
          auth: {
            user: config.email.user,
            pass: config.email.pass,
          },
        },
        defaults: {
          from: config.email.from,
        },
      }),

      useMailOptions: (config: ConfigService) => ({
        defaultFrom: config.email.from,
        defaultReplyTo: config.email.replay,
        nonCriticalEnabled: config.email.nonCriticalEnabled,
      }),
    }),

    // App Modules
    Modules.WalletsModule,
    Modules.WordpressModule,
    Modules.NotificationModule,
  ],
})
export class AppModule {}
