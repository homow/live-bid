export interface WpCommentAuthor {
  livebid_user_id: string;
  display_name: string;
  avatar_url: string | null;
  role: string;
}

export interface WpComment {
  id: number;
  post: number;
  author_name: string;
  date: string;
  content: { rendered: string };
  parent: number;
  livebid_author: WpCommentAuthor | null;
}

export interface WpCommentsPageInfo {
  total: number;
  totalPages: number;
}

export type WpCommentOrder = "desc" | "asc";
