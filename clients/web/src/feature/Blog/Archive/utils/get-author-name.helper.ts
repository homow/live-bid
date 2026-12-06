import type {ArchivePostView} from "@/feature/Blog/Archive/types";

export function getAuthorName(post: ArchivePostView) {
  const author = post.author?.node;

  if (!author) return "LiveBid Team";

  const fullName = [author.firstName, author.lastName]
    .filter(Boolean)
    .join(" ")
    .trim();

  return fullName || author.name || "LiveBid Team";
}
