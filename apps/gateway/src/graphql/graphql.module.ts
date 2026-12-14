import {Module} from "@nestjs/common";
import * as Resolvers from "./resolvers";
import {ConfigService} from "@app/gateway/common/modules";
import {ClientsModule, Transport} from "@nestjs/microservices";
import {AUTH_SERVICE_NAME, CORE_SERVICE_NAME} from "@live-bid/services/names";

@Module({
  imports: [
    // Client Services
    ClientsModule.registerAsync([
      // Auth Microservice
      {
        name: AUTH_SERVICE_NAME,
        useFactory: (config: ConfigService) => ({
          transport: Transport.REDIS,
          options: {
            db: 0,
            host: config.redis.host,
            port: config.redis.port,
            retryAttempts: 5,
            retryDelay: 1000,
            retryStrategy: (): number => 1000
          },
        }),
        inject: [ConfigService]
      },
      // Core Microservice
      {
        name: CORE_SERVICE_NAME,
        useFactory: (config: ConfigService) => ({
          transport: Transport.REDIS,
          options: {
            db: 0,
            host: config.redis.host,
            port: config.redis.port,
            retryAttempts: 5,
            retryDelay: 1000,
            retryStrategy: (): number => 1000
          },
        }),
        inject: [ConfigService]
      }
    ]),
  ],
  providers: [
    Resolvers.AuthResolver,
    Resolvers.UserResolver,
    Resolvers.RolesResolver,
    Resolvers.HealthResolver,
    Resolvers.WordpressResolver
  ],
})
export class AppGraphQLModule {}
