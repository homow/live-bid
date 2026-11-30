import type {NullOrData} from "../../../../types";
import {Field, Int, ObjectType} from "@nestjs/graphql";

@ObjectType()
export class PostFeaturedImageMediaDetailsOutputWP {
  @Field(() => Int, {nullable: true})
  width: NullOrData<number>;

  @Field(() => Int, {nullable: true})
  height: NullOrData<number>;
}

@ObjectType()
export class PostFeaturedImageNodeOutputWP {
  @Field(() => String, {nullable: true})
  sourceUrl: NullOrData<string>;

  @Field(() => String, {nullable: true})
  altText: NullOrData<string>;

  @Field(() => PostFeaturedImageMediaDetailsOutputWP, {nullable: true})
  mediaDetails: NullOrData<PostFeaturedImageMediaDetailsOutputWP>;
}

@ObjectType()
export class PostFeaturedImageOutputWP {
  @Field(() => PostFeaturedImageNodeOutputWP, {nullable: true})
  node: NullOrData<PostFeaturedImageNodeOutputWP>;
}
