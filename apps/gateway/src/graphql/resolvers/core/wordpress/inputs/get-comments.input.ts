import {InputType, OmitType} from "@nestjs/graphql";
import {BasePaginationInputs} from "@app/gateway/common/inputs";

@InputType()
export class GetCommentsInput extends OmitType<BasePaginationInputs, 'orderBy'>(
  BasePaginationInputs,
  ['orderBy']
) {}
