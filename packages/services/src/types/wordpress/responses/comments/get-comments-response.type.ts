import type {NullOrData} from "../../../gateway";
import type {HttpPageInfoWP} from "../../common";
import type {UserRoleEnum} from "@live-bid/contracts/enums";

export type LiveBidCommentAuthor = {
  role: UserRoleEnum;
  display_name: string;
  livebid_user_id: string;
  avatar_url: NullOrData<string>;
};

export interface GetCommentsRequireWP {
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

export interface GetCommentsResponseWP {
  pageInfo: HttpPageInfoWP;
  comments: GetCommentsRequireWP[];
}
