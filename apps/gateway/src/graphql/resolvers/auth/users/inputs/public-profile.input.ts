import {Field, InputType} from "@nestjs/graphql";

@InputType()
export class PublicProfileInput {
  @Field(() => String, {nullable: true})
  username?: string;

  @Field(() => String, {nullable: true})
  user_id?: string;
}
