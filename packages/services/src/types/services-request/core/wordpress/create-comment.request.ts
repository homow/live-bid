import type {CreateCommentInputWP} from "../../../wordpress";

export type CreateWPCommentRequestService = Pick<CreateCommentInputWP,
  | 'role'
  | 'content'
  | 'commentOn'
  | 'displayName'
  | 'livebidUserId'
> & {
  ip?: string;
  userAgent?: string;
};
