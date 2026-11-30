import {Controller} from "@nestjs/common";
import type {PostWP} from "@live-bid/services/types";
import {WordpressService} from "./wordpress.service";
import {PostIdTypeWP} from "@live-bid/services/enums";
import {WORDPRESS_MESSAGES} from "@live-bid/services/messages";
import {MessagePattern, Payload} from "@nestjs/microservices";

@Controller()
export class WordpressController {
  constructor(private readonly wordpressService: WordpressService) {}

  @MessagePattern(WORDPRESS_MESSAGES.GET_POST)
  getPost(
    @Payload() slug: string,
  ): Promise<PostWP | null> {
    return this.wordpressService.getPost({
      idType: PostIdTypeWP.SLUG,
      id: slug,
    });
  }
}
