import {Field, InputType, Int} from "@nestjs/graphql";
import {BaseOrderByEnum, BaseSortByEnum} from "@app/gateway/common/enums";

@InputType({
  isAbstract: true
})
export class BasePaginationInputs {
  @Field(() => Int, {defaultValue: 10, nullable: true})
  limit?: number;

  @Field(() => Int, {defaultValue: 1, nullable: true})
  page?: number;

  @Field(() => BaseOrderByEnum, {defaultValue: BaseOrderByEnum.created_at, nullable: true})
  orderBy?: BaseOrderByEnum;

  @Field(() => BaseSortByEnum, {defaultValue: BaseSortByEnum.desc, nullable: true})
  sortBy?: BaseSortByEnum;

  @Field(() => [Int], {nullable: true})
  categories?: number[];

  @Field(() => [Int], {nullable: true})
  tags?: number[];
}
