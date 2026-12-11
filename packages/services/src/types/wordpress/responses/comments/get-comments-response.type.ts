export interface GetCommentsResponseWP {
  id: number;
  post: number;
  author_name: string;
  date: string;
  parent: number;
  content: {
    rendered: string;
  };
}
