import {Field, ObjectType} from "@nestjs/graphql";

@ObjectType()
export class PublicProfileOutput {
  @Field(() => String)
  display_name: string;

  @Field(() => String, {nullable: true})
  username: string | null;

  @Field(() => Boolean)
  is_active: boolean;
}
