import {z} from "zod";
import {PaginationSchema} from "../../common";

export const GetPostCommentsWPSchema = PaginationSchema.omit({
  orderBy: true
});

export type GetPostCommentsWPSchemaType = z.infer<typeof GetPostCommentsWPSchema>;
