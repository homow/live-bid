import type {NullOrData} from "../../../../types";
import {Field, ObjectType} from "@nestjs/graphql";

@ObjectType()
export class PostAvatarOutputWP {
  @Field(() => String, {nullable: true})
  url: NullOrData<string>;
}

@ObjectType()
export class PostAuthorNodeOutputWP {
  @Field(() => String, {nullable: true})
  name: NullOrData<string>;

  @Field(() => String, {nullable: true})
  slug: NullOrData<string>;

  @Field(() => String, {nullable: true})
  firstName: NullOrData<string>;

  @Field(() => String, {nullable: true})
  lastName: NullOrData<string>;

  @Field(() => PostAvatarOutputWP, {nullable: true})
  avatar: NullOrData<PostAvatarOutputWP>;
}

@ObjectType()
export class PostAuthorOutputWP {
  @Field(() => PostAuthorNodeOutputWP)
  node: PostAuthorNodeOutputWP;
}
