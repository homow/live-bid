import {ObjectType} from "@nestjs/graphql";
import {GetCategoriesOutput} from "./get-categories.output";

@ObjectType()
export class GetTagsOutput extends GetCategoriesOutput {}
