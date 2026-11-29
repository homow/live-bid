import {Inject} from "@nestjs/common";
import * as Decorators from './decorators';
import * as Outputs from './outputs';
import {Args, Query, Resolver} from "@nestjs/graphql";
import {ClientProxy} from "@nestjs/microservices";
import {CORE_SERVICE_NAME} from "@live-bid/services/names";
import {WORDPRESS_MESSAGES} from "@live-bid/services/messages";
import {firstValueFrom} from "rxjs";
import {PostWP} from "@live-bid/services/types";

@Resolver()
export class WordpressResolver {
  constructor(
    @Inject(CORE_SERVICE_NAME) private readonly coreClient: ClientProxy,
  ) {}

  @Decorators.GetPostDecorators()
  @Query(() => Outputs.GetPostOutput)
  async post(
    @Args(
      'slug',
      {type: () => String},
    ) slug: string,
  ): Promise<PostWP> {
    return firstValueFrom<PostWP>(
      this.coreClient.send(
        WORDPRESS_MESSAGES.GET_POST,
        slug,
      )
    );
  }
}
