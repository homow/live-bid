import type {CreateCommentInputWP} from "../../../wordpress";

export type CreateCommentRequestService = Pick<CreateCommentInputWP,
  | 'role'
  | 'content'
  | 'commentOn'
  | 'displayName'
  | 'livebidUserId'
> & {
  ip: string;
  userAgent: string;
};
