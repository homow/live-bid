import {Field, InputType, Int} from "@nestjs/graphql";

@InputType()
export class GetPosts {
  @Field(() => Int, {nullable: true})
  first?: number;

  @Field(() => Int, {nullable: true})
  last?: number;

  @Field(() => String, {nullable: true})
  after?: string;

  @Field(() => String, {nullable: true})
  before?: string;
}
