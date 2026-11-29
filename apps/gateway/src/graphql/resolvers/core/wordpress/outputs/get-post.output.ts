import {Field, ObjectType, ID, Int} from "@nestjs/graphql";
import type {NullOrData} from "@live-bid/services/types";
import {PostAuthorOutputWP, PostNodesOutputWP, PostFeaturedImageOutputWP} from "@live-bid/services/common";

@ObjectType()
export class GetPostOutput {
  @Field(() => Int, {nullable: true})
  databaseId: NullOrData<number>;

  @Field(() => ID, {nullable: true})
  id: NullOrData<string>;

  @Field(() => String, {nullable: true})
  slug: NullOrData<string>;

  @Field(() => String, {nullable: true})
  title: NullOrData<string>;

  @Field(() => String, {nullable: true})
  date: NullOrData<string>;

  @Field(() => String, {nullable: true})
  modified: NullOrData<string>;

  @Field(() => String, {nullable: true})
  excerpt: NullOrData<string>;

  @Field(() => Int, {nullable: true})
  commentCount: NullOrData<number>;

  @Field(() => PostAuthorOutputWP, {nullable: true})
  author: NullOrData<PostAuthorOutputWP>;

  @Field(() => PostFeaturedImageOutputWP, {nullable: true})
  featuredImage: NullOrData<PostFeaturedImageOutputWP>;

  @Field(() => PostNodesOutputWP, {nullable: true})
  categories: NullOrData<PostNodesOutputWP>;

  @Field(() => PostNodesOutputWP, {nullable: true})
  tags: NullOrData<PostNodesOutputWP>;

  @Field(() => String, {nullable: true})
  content: NullOrData<string>;
}
