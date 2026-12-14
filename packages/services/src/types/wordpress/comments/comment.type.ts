import type {NullOrData} from "../../gateway";
import type {CommentAuthorTypeWP, UserWP} from "../users";
import type {CommentToCommenterConnectionEdgeWP, CommentToContentNodeConnectionEdgeWP, CommentToParentCommentConnectionEdgeWP, CommentToCommentConnectionWP} from './comment-edges.type';

export type CommenterWP = UserWP | CommentAuthorTypeWP;

export interface CommentWP {
  id: string;
  databaseId: number;
  content: NullOrData<string>;
  date: NullOrData<string>;
  dateGmt: NullOrData<string>;
  status: NullOrData<string>;
  type: NullOrData<string>;
  author: NullOrData<CommentToCommenterConnectionEdgeWP>;
  commentedOn: NullOrData<CommentToContentNodeConnectionEdgeWP>;
  parent: NullOrData<CommentToParentCommentConnectionEdgeWP>;
  parentDatabaseId: NullOrData<number>;
  parentId: NullOrData<string>;
  replies: NullOrData<CommentToCommentConnectionWP>;
  agent: NullOrData<string>;
  karma: NullOrData<number>;
  link: NullOrData<string>;
  uri: NullOrData<string>;
}
