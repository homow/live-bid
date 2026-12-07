import {Module} from "@nestjs/common";
import * as Services from "./services";
import {WordpressController} from "./wordpress.controller";

@Module({
  controllers: [WordpressController],
  providers: [
    Services.WordpressService,
    Services.WordpressApiService,
  ],
})
export class WordpressModule {}
