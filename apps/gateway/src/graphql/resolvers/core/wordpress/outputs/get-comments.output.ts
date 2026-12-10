import {Field, Int, ObjectType} from '@nestjs/graphql';

@ObjectType()
class GetCommentsContentOutput {
  @Field(() => String)
  rendered: string;
}

@ObjectType()
class GetCommentsAvatarUrlsOutput {
  @Field(() => String)
  '24': string;

  @Field(() => String)
  '48': string;

  @Field(() => String)
  '96': string;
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

  @Field(() => GetCommentsAvatarUrlsOutput)
  author_avatar_urls: GetCommentsAvatarUrlsOutput;

  @Field(() => Int, {nullable: true})
  first_reply_id: number | null;
}
