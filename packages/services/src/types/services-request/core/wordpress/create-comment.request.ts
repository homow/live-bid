import type {CreateCommentInputWP} from "../../../wordpress";

export type CreateWPCommentRequestService = Pick<CreateCommentInputWP,
  | 'content'
  | 'commentOn'
  | 'avatarUrl'
  | 'displayName'
  | 'livebidUserId'
> & {
  ip?: string;
  userAgent?: string;
};
