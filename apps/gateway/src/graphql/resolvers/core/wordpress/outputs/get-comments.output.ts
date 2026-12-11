import {Field, Int, ObjectType} from '@nestjs/graphql';

@ObjectType()
class GetCommentsContentOutput {
  @Field(() => String)
  rendered: string;
}

@ObjectType()
export class GetCommentsOutput {
  @Field(() => Int)
  id: number;

  @Field(() => Int)
  post: number;

  @Field(() => String)
  author_name: string;

  @Field(() => String)
  date: string;

  @Field(() => GetCommentsContentOutput)
  content: GetCommentsContentOutput;

  @Field(() => Int, {
    description: 'ID of the parent comment. Returns 0 for top-level comments.',
  })
  parent: number;
}
