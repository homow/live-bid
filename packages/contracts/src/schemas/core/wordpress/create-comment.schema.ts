import {z} from "zod";

export const CreateWPCommentSchema = z.object({
  postId: z.int().positive().nonoptional(),
  content: z.string().min(3).max(1000).nonempty(),
});

export type CreateWPCommentSchemaType = z.infer<typeof CreateWPCommentSchema>;
