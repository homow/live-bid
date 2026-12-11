import {Field, InputType, Int} from "@nestjs/graphql";

@InputType()
export class CreateCommentInput {
  @Field(() => String)
  content: string;

  @Field(() => Int)
  postId: number;
}
