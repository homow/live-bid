export interface ArchivePostCategory {
  databaseId: number;
  name: string;
  slug: string;
}

export interface ArchivePostTag {
  databaseId: number;
  name: string;
  slug: string;
}

export interface ArchivePostAuthor {
  avatar: {
    url: string;
  } | null;
  firstName: string | null;
  lastName: string | null;
  name: string;
  slug: string;
}

export interface ArchivePost {
  databaseId: number;
  slug: string;
  title: string;
  date: string;
  readingTime: number;
  excerpt: string;
  commentCount: number;
  featuredImage: {
    node: {
      altText: string | null;
      sourceUrl: string;
      mediaDetails: {
        height: number;
        width: number;
      };
    } | null;
  } | null;
  categories: {
    nodes: ArchivePostCategory[];
  };
  tags: {
    nodes: ArchivePostTag[];
  };
  author: {
    node: ArchivePostAuthor | null;
  } | null;
}

export interface ArchivePostView extends ArchivePost {
  plainExcerpt: string;
}

export interface GetPostsResponse {
  posts: {
    posts: ArchivePost[];
    pageInfo: {
      total: number;
      totalPages: number;
    };
  };
}
