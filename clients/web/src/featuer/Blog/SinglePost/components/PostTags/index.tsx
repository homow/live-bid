import Link from "next/link";
import type { Post } from "@/featuer/Blog/SinglePost/types";

type PostTagsProps = Pick<Post, "tags">;

export default function PostTags({ tags }: PostTagsProps) {
  if (!tags.nodes.length) return null;

  return (
    <nav
      aria-label="برچسب های مقاله"
      dir="rtl"
      className="flex flex-wrap items-center gap-2"
    >
      <span className="text-sm text-gray-500">برچسب ها:</span>

      {tags.nodes.map((tag) => (
        <Link
          key={tag.databaseId}
          href={`/blog/tag/${tag.slug}`}
          className="rounded-full border border-gray-200 px-3 py-1 text-sm text-gray-600 transition-colors hover:bg-gray-100"
        >
          {tag.name}
        </Link>
      ))}
    </nav>
  );
}
