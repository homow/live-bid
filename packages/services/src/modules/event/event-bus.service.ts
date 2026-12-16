import {Logger} from "nestjs-pino";
import {EVENT_BUS_NAME} from "../../names";
import type {AppEventsType} from "../../events";
import {ClientProxy} from "@nestjs/microservices";
import {Inject, Injectable} from "@nestjs/common";

@Injectable()
export class EventBus {
  constructor(
    private readonly logger: Logger,
    @Inject(EVENT_BUS_NAME) private readonly client: ClientProxy,
  ) {}

  publish<E extends keyof AppEventsType>(event: E, payload: AppEventsType[E]): void {
    this.client.emit(event, payload).subscribe({
      error: (error: unknown) => {
        this.logger.error({error, event}, "Event publishing failed");
      },
    });
  }
}
