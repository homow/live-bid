import {Field, Int, ObjectType} from "@nestjs/graphql";
import type {NullOrData} from "@live-bid/services/types";
import {PostAuthorOutputWP, PostFeaturedImageOutputWP, PostNodesOutputWP} from "@live-bid/services/common";

@ObjectType()
export class GetPostsOutput {
  @Field(() => Int, {nullable: true})
  databaseId: number | null;

  @Field(() => String, {nullable: true})
  slug: string | null;

  @Field(() => String, {nullable: true})
  title: NullOrData<string>;

  @Field(() => String, {nullable: true})
  date: NullOrData<string>;

  @Field(() => PostFeaturedImageOutputWP, {nullable: true})
  featuredImage: NullOrData<PostFeaturedImageOutputWP>;

  @Field(() => String, {nullable: true})
  excerpt: NullOrData<string>;

  @Field(() => PostNodesOutputWP, {nullable: true})
  categories: NullOrData<PostNodesOutputWP>;

  @Field(() => Int, {nullable: true})
  readingTime: NullOrData<number>;

  @Field(() => Int, {nullable: true})
  commentCount: NullOrData<number>;

  @Field(() => PostAuthorOutputWP, {nullable: true})
  author: NullOrData<PostAuthorOutputWP>;

  @Field(() => PostNodesOutputWP, {nullable: true})
  tags: NullOrData<PostNodesOutputWP>;
}
