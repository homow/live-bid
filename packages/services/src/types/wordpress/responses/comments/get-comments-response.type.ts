import type {NullOrData} from "../../../gateway";

export type LiveBidCommentAuthor = {
  livebid_user_id: string;
  display_name: string;
  avatar_url: NullOrData<string>;
  role: string;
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
