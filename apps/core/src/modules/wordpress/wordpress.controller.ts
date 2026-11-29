import {Controller} from "@nestjs/common";
import {MessagePattern, Payload} from "@nestjs/microservices";
import {WordpressService} from "./wordpress.service";
import {WORDPRESS_MESSAGES} from "@live-bid/services/messages";
import {PostIdTypeWP} from "@live-bid/services/enums";
import {PostWP} from "@live-bid/services/types";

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
