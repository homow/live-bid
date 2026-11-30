export interface PostCategory {
  databaseId: number;
  name: string;
  slug: string;
}

export interface PostTag {
  databaseId: number;
  name: string;
  slug: string;
}

export interface PostAuthor {
  avatar: {
    url: string;
  };
  name: string;
  slug: string;
  lastName: string | null;
  firstName: string | null;
}

export interface PostFeaturedImage {
  mediaDetails: {
    height: number;
    width: number;
  };
  altText: string;
  sourceUrl: string;
}

export interface Post {
  commentCount: number;
  databaseId: number;
  id: string;

  date: string;
  modified: string;
  readingTime: number;

  focusKeyword: string;
  title: string;
  slug: string;
  canonicalUrl: string;
  seoTitle: string;
  robotsIndex: boolean;
  robotsFollow: boolean;

  featuredImage: {
    node: PostFeaturedImage | null;
  } | null;

  categories: {
    nodes: PostCategory[];
  };

  tags: {
    nodes: PostTag[];
  };

  author: {
    node: PostAuthor | null;
  } | null;

  seoDescription: string;
  excerpt: string;
  content: string;
}

export interface PostResponse {
  post: Post;
}
