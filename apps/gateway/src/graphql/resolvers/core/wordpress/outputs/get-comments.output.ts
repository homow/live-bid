import {UserRoleEnum} from '@app/gateway/common/enums';
import {Field, Int, ObjectType} from '@nestjs/graphql';
import {BasePageInfoOutputWP} from "@live-bid/services/common";
import type {GetCommentsRequireWP} from "@live-bid/services/types";

@ObjectType()
class LiveBidCommentAuthorOutput {
  @Field(() => String)
  livebid_user_id: string;

  @Field(() => String)
  display_name: string;

  @Field(() => String, {nullable: true})
  avatar_url: string | null;

  @Field(() => UserRoleEnum)
  role: UserRoleEnum;
}

@ObjectType()
class GetCommentsContentOutput {
  @Field(() => String)
  rendered: string;
}

@ObjectType()
export class CommentsOutput implements GetCommentsRequireWP {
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

  @Field(() => LiveBidCommentAuthorOutput, {nullable: true})
  livebid_author: LiveBidCommentAuthorOutput | null;
}

@ObjectType()
export class GetCommentsOutput {
  @Field(() => [CommentsOutput])
  comments: CommentsOutput[];

  @Field(() => BasePageInfoOutputWP)
  pageInfo: BasePageInfoOutputWP;
}
