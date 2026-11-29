import type {NullOrData} from "../../../types";
import {Field, ObjectType} from "@nestjs/graphql";

@ObjectType()
export class AvatarOutputWP {
  @Field(() => String, {nullable: true})
  url: NullOrData<string>;
}

@ObjectType()
export class AuthorNodeOutputWP {
  @Field(() => String, {nullable: true})
  name: NullOrData<string>;

  @Field(() => String, {nullable: true})
  slug: NullOrData<string>;

  @Field(() => AvatarOutputWP, {nullable: true})
  avatar: AvatarOutputWP;
}

@ObjectType()
export class AuthorOutputWP {
  @Field(() => AuthorNodeOutputWP, {nullable: true})
  node: AuthorNodeOutputWP;
}
