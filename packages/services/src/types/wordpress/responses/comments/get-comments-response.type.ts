export interface GetCommentsResponseWP {
  id: number;
  post: number;
  parent: number;
  author: number;
  author_name: string;
  date: string;
  content: {
    rendered: string;
  };
  author_avatar_urls: {
    '24': string;
    '48': string;
    '96': string;
  };
  first_reply_id: number | null;
}
