import {EVENT_BUS_NAME} from "../../names";
import {EventBus} from "./event-bus.service";
import {Transport} from "@nestjs/microservices";
import {ClientsModule} from "@nestjs/microservices";
import type {EventBusAsyncOptions} from './event-bus.interface';
import {type DynamicModule, Global, Module} from "@nestjs/common";

@Global()
@Module({})
export class EventBusModule {
  // noinspection JSUnusedGlobalSymbols
  static forRootAsync(options: EventBusAsyncOptions): DynamicModule {
    return {
      module: EventBusModule,
      imports: [
        ClientsModule.registerAsync([{
          name: EVENT_BUS_NAME,
          inject: options.inject ?? [],
          imports: options.imports ?? [],
          useFactory: async (...args: unknown[]) => {
            const {host, db, port} = await options.useFactory(...args);
            return {
              transport: Transport.REDIS,
              options: {db, host, port, retryAttempts: 5, retryDelay: 1000},
            };
          }
        }])
      ],
      exports: [EventBus],
      providers: [EventBus],
    };
  }
}
