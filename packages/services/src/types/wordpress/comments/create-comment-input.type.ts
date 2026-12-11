import type {CommentStatusEnumWP} from '../../../enums';
import type {UserRoleEnum} from "@live-bid/contracts/enums";

export interface CreateCommentInputWP {
  author?: string;
  authorEmail?: string;
  authorUrl?: string;
  clientMutationId?: string;
  commentOn: number;
  content: string;
  date?: string;
  parent?: string;
  status?: CommentStatusEnumWP;
  type?: string;

  /**
   * **Live Bid fields**
   * */
  livebidUserId: string;
  displayName: string;
  role: UserRoleEnum;
}
