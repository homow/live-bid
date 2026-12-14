import {Logger} from "nestjs-pino";
import {EVENT_BUS_NAME} from "../../names";
import {ClientProxy} from "@nestjs/microservices";
import {Inject, Injectable} from "@nestjs/common";
import type {AllAuthEventsType} from "../../events";

@Injectable()
export class EventBus {
  constructor(
    private readonly logger: Logger,
    @Inject(EVENT_BUS_NAME) private readonly client: ClientProxy,
  ) {}

  publish<E extends keyof AllAuthEventsType>(event: E, payload: AllAuthEventsType[E]): void {
    this.client.emit(event, payload).subscribe({
      error: (error: unknown) => {
        this.logger.error({error, event}, "Event publishing failed");
      },
    });
  }
}
