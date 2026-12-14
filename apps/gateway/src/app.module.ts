import {Module} from '@nestjs/common';
import {LoggerModule} from "nestjs-pino";
import {GraphQLModule} from "@nestjs/graphql";
import {AppController} from './app.controller';
import {PassportModule} from "@nestjs/passport";
import {ThrottlerModule} from "@nestjs/throttler";
import {CacheModule} from "@live-bid/services/cache";
import {NodeEnvEnum} from "@live-bid/contracts/enums";
import {GraphqlExceptionFilter} from "./common/filters";
import {EventBusModule} from "@live-bid/services/modules";
import {createLoggerConfig} from "@live-bid/services/lib";
import {AccessStrategy} from "@app/gateway/common/strategies";
import {ApolloDriver, ApolloDriverConfig} from "@nestjs/apollo";
import {APP_FILTER, APP_GUARD, APP_INTERCEPTOR} from "@nestjs/core";
import {AppGraphQLModule} from "@app/gateway/graphql/graphql.module";
import {ConfigModule, ConfigService} from "@app/gateway/common/modules";
import {CacheableInterceptor, CacheEvictInterceptor} from "./common/interceptors";
import {AccessTokenGuard, GraphqlThrottleGuard, RoleGuard} from "./common/guards";
import {ComplexityCustom, createGraphqlConfigs, createThrottlerConfig} from "@app/gateway/lib/configs";

@Module({
  imports: [
    // Config Service
    ConfigModule,

    // Passport Module
    PassportModule,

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

    // GraphQL Configs
    GraphQLModule.forRootAsync<ApolloDriverConfig>({
      driver: ApolloDriver,
      inject: [ConfigService],
      imports: [ConfigModule],
      useFactory: (config: ConfigService) => createGraphqlConfigs(config),
    }),

    // Throttle Config for Limits
    ThrottlerModule.forRootAsync({
      inject: [ConfigService],
      imports: [ConfigModule],
      useFactory: (config: ConfigService) => createThrottlerConfig(config),
    }),

    // Cache Module
    CacheModule,

    // App GraphQL Module
    AppGraphQLModule,

    EventBusModule.forRootAsync({
      inject: [ConfigService],
      imports: [ConfigModule],
      useFactory: (config: ConfigService) => ({
        db: 0,
        port: config.redis.port,
        host: config.redis.host,
      })
    })
  ],
  providers: [
    AccessStrategy,
    ComplexityCustom,

    // Throttle Guard
    {provide: APP_GUARD, useClass: GraphqlThrottleGuard},

    // Rpc Exceptions
    {provide: APP_FILTER, useClass: GraphqlExceptionFilter},

    // Access Token Guard
    {provide: APP_GUARD, useClass: AccessTokenGuard},

    // Role Guard
    {provide: APP_GUARD, useClass: RoleGuard},

    // Cacheable and Cache-Evict Interceptors
    {provide: APP_INTERCEPTOR, useClass: CacheableInterceptor},
    {provide: APP_INTERCEPTOR, useClass: CacheEvictInterceptor},
  ],
  controllers: [AppController]
})
export class AppModule {}
