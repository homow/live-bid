export interface GetCommentsResponseWP {
  id: number;
  post: number;
  author_name: string;
  date: string;
  content: {
    rendered: string;
  };
  first_reply_id: number | null;
}
