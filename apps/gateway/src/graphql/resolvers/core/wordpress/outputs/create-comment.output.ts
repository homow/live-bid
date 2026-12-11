import {Field, ObjectType} from "@nestjs/graphql";

@ObjectType()
export class CreateCommentOutput {
  @Field(() => Boolean, {nullable: true})
  success?: boolean;
}
