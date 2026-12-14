import type {NullOrData} from "../../gateway";
import type {PostToCategoryConnectionWP, PostToTagConnectionWP, PostToCommentConnectionWP, NodeWithAuthorToUserConnectionEdgeWP, NodeWithFeaturedImageToMediaItemConnectionEdgeWP} from './post-edges.type';

export interface PostWP {
  id: string;
  databaseId: number;
  title: NullOrData<string>;
  content: NullOrData<string>;
  excerpt: NullOrData<string>;
  slug: NullOrData<string>;
  date: NullOrData<string>;
  dateGmt: NullOrData<string>;
  modified: NullOrData<string>;
  modifiedGmt: NullOrData<string>;
  status: NullOrData<string>;
  commentCount: NullOrData<number>;
  commentStatus: NullOrData<string>;
  authorDatabaseId: NullOrData<number>;
  authorId: NullOrData<string>;
  featuredImageDatabaseId: NullOrData<number>;
  featuredImageId: NullOrData<string>;
  guid: NullOrData<string>;
  link: NullOrData<string>;
  uri: NullOrData<string>;
  isSticky: boolean;
  hasPassword: NullOrData<boolean>;
  author: NullOrData<NodeWithAuthorToUserConnectionEdgeWP>;
  categories: NullOrData<PostToCategoryConnectionWP>;
  tags: NullOrData<PostToTagConnectionWP>;
  comments: NullOrData<PostToCommentConnectionWP>;
  featuredImage: NullOrData<NodeWithFeaturedImageToMediaItemConnectionEdgeWP>;

  /** **SEO title (meta title)** defined in the LiveBid SEO WordPress plugin.
   * Used as the preferred title for search engine result pages (SERPs).
   * Returns null when no custom SEO title has been defined.
   */
  seoTitle: NullOrData<string>;

  /** **SEO meta description** defined in the LiveBid SEO WordPress plugin.
   * Provides a custom summary of the post for search engine result snippets.
   * Returns null when no custom meta description has been defined.
   */
  seoDescription: NullOrData<string>;

  /** **Focus keyword** defined in the LiveBid SEO WordPress plugin.
   * Represents the primary keyword targeted by the post for SEO purposes.
   * Used as an editorial SEO reference, not as a direct ranking signal.
   * Returns null when no focus keyword has been defined.
   */
  focusKeyword: NullOrData<string>;

  /** **Canonical URL** defined in the LiveBid SEO WordPress plugin.
   * Specifies the preferred URL of the post for search engines.
   * Helps prevent duplicate content issues by identifying the canonical version.
   * Returns null when no custom canonical URL has been defined.
   */
  canonicalUrl: NullOrData<string>;

  /** **Robots index directive** defined in the LiveBid SEO WordPress plugin.
   * Determines whether search engines are allowed to index the post.
   * Returns true when indexing is allowed,
   * false when indexing is explicitly disabled,
   * and null when the default behavior should apply.
   */
  robotsIndex: NullOrData<boolean>;

  /** **Robots follow directive** defined in the LiveBid SEO WordPress plugin.
   * Determines whether search engines are allowed to follow links on the post.
   * Returns true when link following is allowed,
   * false when link following is explicitly disabled,
   * and null when the default behavior should apply.
   */
  robotsFollow: NullOrData<boolean>;

  /**
   * **Estimated reading time**
   * The estimated time required to read the post, in minutes.
   * Calculated and stored by the LiveBid WordPress plugin.
   * Returns null when the post has no readable content.
   */
  readingTime: NullOrData<number>;
}
