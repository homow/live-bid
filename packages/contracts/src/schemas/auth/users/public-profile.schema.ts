import {z} from "zod";
import {UsernameSchema, UUIDv7Schema} from "../../common";

export const PublicProfileSchema = z.object({
  user_id: UUIDv7Schema,
  username: UsernameSchema,
})
  .partial()
  .refine(arg => (arg.user_id || arg.username), {
    message: "At least one field (username or user_id) must be provided.",
    path: ['user_id'],
    params: ['username', 'display_name'],
  });

export type PublicProfileSchemaType = z.infer<typeof PublicProfileSchema>;
