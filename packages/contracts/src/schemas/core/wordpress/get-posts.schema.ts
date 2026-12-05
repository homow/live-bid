import {z} from "zod";
import {getPaginationWithOffsetSchema, PaginationSchema} from "../../common";

export const GetPostsSchema = getPaginationWithOffsetSchema(
  PaginationSchema.extend({
    tags: z.array(z.int().min(1)).optional(),
    categories: z.array(z.int().min(1)).optional(),
  })
);

export type GetPostsSchemaType = z.infer<typeof GetPostsSchema>;
