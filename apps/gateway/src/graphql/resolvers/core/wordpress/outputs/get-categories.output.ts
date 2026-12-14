import {Field, Int, ObjectType} from "@nestjs/graphql";
import {PostNodesItemOutputWP} from "@live-bid/services/common";

@ObjectType()
export class GetCategoriesOutput extends PostNodesItemOutputWP {
  @Field(() => Int, {nullable: true})
  count?: number;
}
