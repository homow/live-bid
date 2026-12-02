export interface PageInfoWP {
  endCursor: string | null;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
  startCursor: string | null;
}

export interface HttpPageInfoWP {
  total: number;
  totalPages: number;
}
