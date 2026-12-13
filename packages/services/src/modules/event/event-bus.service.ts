import {Logger} from "nestjs-pino";
import {EVENT_BUS_NAME} from "../../names";
import {ClientProxy} from "@nestjs/microservices";
import {Inject, Injectable} from "@nestjs/common";

@Injectable()
export class EventBus {
  constructor(
    @Inject(EVENT_BUS_NAME) private readonly client: ClientProxy,
    private readonly logger: Logger,
  ) {}

  publish<T>(event: string, payload: T): void {
    this.client.emit(event, payload).subscribe({
      error: (error: unknown) => {
        this.logger.error({error, event}, "Event publishing failed");
      },
    });
  }
}
