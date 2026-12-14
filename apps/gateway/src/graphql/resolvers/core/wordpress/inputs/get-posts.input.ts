import {Field, InputType, Int} from "@nestjs/graphql";
import {BasePaginationInputs} from "@app/gateway/common/inputs";

@InputType()
export class GetPostsInput extends BasePaginationInputs {
  @Field(() => [Int], {nullable: true})
  categories?: number[];

  @Field(() => [Int], {nullable: true})
  tags?: number[];
}
