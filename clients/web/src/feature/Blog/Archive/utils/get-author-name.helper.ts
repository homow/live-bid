import type {Post} from "@/feature/Blog/SinglePost/types";
import type {ArchivePostView} from "@/feature/Blog/Archive/types";

type AuthorRelation = ArchivePostView["author"] | Post["author"];

/**
 * Resolves the display name of a post's author.
 *
 * Falls back to the author's WordPress username, and finally to
 * the generic "LiveBid Team" label when no author is available.
 *
 * @param post - A post-like object containing an author relation.
 * @returns {string} The author's display name.
 */
export function getAuthorName(post: { author?: AuthorRelation }): string {
  const author = post.author?.node;

  if (!author) return "LiveBid Team";

  const fullName = [author.firstName, author.lastName]
    .filter(Boolean)
    .join(" ")
    .trim();

  return fullName || author.name || "LiveBid Team";
}
