import type {NullOrData} from "../../../gateway";
import type {UserRoleEnum} from "@live-bid/contracts/enums";

export type LiveBidCommentAuthor = {
  livebid_user_id: string;
  display_name: string;
  avatar_url: NullOrData<string>;
  role: UserRoleEnum;
};

export interface GetCommentsResponseWP {
  id: number;
  post: number;
  author_name: string;
  date: string;
  parent: number;
  content: {
    rendered: string;
  };
  livebid_author: NullOrData<LiveBidCommentAuthor>;
}
