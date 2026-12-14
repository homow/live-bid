import {BasePaginationInputs} from "@app/gateway/common/inputs";
import {Field, InputType, Int, OmitType} from "@nestjs/graphql";

@InputType()
export class GetCommentsInput extends OmitType<BasePaginationInputs, 'orderBy'>(
  BasePaginationInputs,
  ['orderBy']
) {
  @Field(() => Int)
  postId: number;
}
