import {z} from "zod";

export const CreateCommentSchema = z.object({
  postId: z.int().positive().nonoptional(),
  content: z.string().min(3).max(1000).nonempty(),
});

export type CreateCommentSchemaType = z.infer<typeof CreateCommentSchema>;
