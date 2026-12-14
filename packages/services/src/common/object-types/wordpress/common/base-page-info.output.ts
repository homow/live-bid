import type {HttpPageInfoWP} from "../../../../types";
import {Field, Int, ObjectType} from "@nestjs/graphql";

@ObjectType()
export class BasePageInfoOutputWP implements HttpPageInfoWP {
  @Field(() => Int)
  total: number;

  @Field(() => Int)
  totalPages: number;
}
