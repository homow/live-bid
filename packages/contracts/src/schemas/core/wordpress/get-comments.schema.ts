import {z} from "zod";
import {PaginationSchema} from "../../common";

export const GetPostCommentsWPSchema = PaginationSchema.omit({
  orderBy: true
}).extend({
  postId: z.int().min(1)
});

export type GetPostCommentsWPSchemaType = z.infer<typeof GetPostCommentsWPSchema>;
