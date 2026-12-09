import Link from "next/link";
import type {Post} from "@/feature/Blog/SinglePost/types";

type PostCategoriesProps = Pick<Post, "categories">;

export default function PostCategories({categories}: PostCategoriesProps) {
  if (!categories.nodes.length) return null;

  return (
    <nav
      aria-label="Article Categories"
      className="flex flex-wrap items-center gap-2"
    >
      <span className="text-sm text-gray-500">Category:</span>

      {categories.nodes.map((category) => (
        <Link
          key={category.databaseId}
          href={`/blog?category=${category.databaseId}#articles`}
          className="rounded-full bg-gray-100 px-3 py-1 text-sm text-gray-700 transition-colors hover:bg-gray-200"
        >
          {category.name}
        </Link>
      ))}
    </nav>
  );
}
