import type {NullOrData} from "../../../../types";
import {Field, Int, ObjectType} from "@nestjs/graphql";

@ObjectType()
export class PostCategoryNodeOutputWP {
  @Field(() => Int, {nullable: true})
  databaseId: NullOrData<number>;

  @Field(() => String, {nullable: true})
  name: NullOrData<string>;

  @Field(() => String, {nullable: true})
  slug: NullOrData<string>;
}

@ObjectType()
export class PostCategoryOutputWP {
  @Field(() => [PostCategoryNodeOutputWP], {nullable: true})
  nodes: NullOrData<PostCategoryNodeOutputWP[]>;
}
