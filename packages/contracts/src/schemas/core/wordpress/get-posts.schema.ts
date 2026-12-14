import {z} from "zod";
import {PaginationSchema} from "../../common";

export const GetPostsSchema = PaginationSchema.extend({
  tags: z.array(z.int().min(1)).optional(),
  categories: z.array(z.int().min(1)).optional(),
}).transform(arg => ({
  ...arg,
  categories: arg.categories?.length
    ? arg.categories.join(',')
    : undefined,
  tags: arg.tags?.length
    ? arg.tags.join(',')
    : undefined,
}));

export type GetPostsSchemaType = z.infer<typeof GetPostsSchema>;
