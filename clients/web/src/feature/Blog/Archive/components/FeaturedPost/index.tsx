import Link from "next/link";
import { ArrowLeft, Clock3 } from "lucide-react";
import UnoptimizedImage from "@/Components/Ui/UnoptimizedImage";
import type { ArchivePostView } from "../../types";

interface FeaturedPostProps {
  post: ArchivePostView;
}

function getAuthorName(post: ArchivePostView) {
  const author = post.author?.node;

  if (!author) return "تیم تحریریه";

  const fullName = [author.firstName, author.lastName]
    .filter(Boolean)
    .join(" ")
    .trim();

  return fullName || author.name || "تیم تحریریه";
}

function formatDate(date: string) {
  const value = new Date(date);

  if (Number.isNaN(value.getTime())) return null;

  return new Intl.DateTimeFormat("fa-IR", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(value);
}

export default function FeaturedPost({ post }: FeaturedPostProps) {
  const image = post.featuredImage?.node;
  const category = post.categories.nodes[0];
  const author = post.author?.node;
  const date = formatDate(post.date);

  return (
    <article className="group relative grid overflow-hidden rounded-3xl border border-white/[0.07] bg-[#1b202c] transition-colors duration-300 hover:border-indigo-400/30 lg:grid-cols-2">
      <Link
        href={`/blog/${post.slug}`}
        aria-label={post.title}
        className="relative min-h-64 overflow-hidden bg-[#111827] lg:order-2 lg:min-h-[390px]"
      >
        {image ? (
          <UnoptimizedImage
            src={image.sourceUrl}
            alt={image.altText || post.title}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-indigo-950 via-[#1b202c] to-violet-950" />
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-[#111827]/60 via-transparent to-transparent" />

        <span className="absolute right-5 top-5 rounded-full border border-white/10 bg-black/40 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-md">
          مقاله منتخب
        </span>
      </Link>

      <div className="flex flex-col justify-center p-6 sm:p-8 lg:order-1 lg:p-10">
        {category && (
          <span className="mb-5 w-fit rounded-full border border-indigo-400/20 bg-indigo-500/10 px-3 py-1.5 text-xs font-medium text-indigo-300">
            {category.name}
          </span>
        )}

        <Link href={`/blog/${post.slug}`} className="group/title">
          <h2 className="text-2xl font-bold leading-[1.8] text-white transition-colors group-hover/title:text-indigo-300 sm:text-3xl">
            {post.title}
          </h2>
        </Link>

        {post.plainExcerpt && (
          <p className="mt-4 line-clamp-3 text-sm leading-8 text-[#a1a7b8]">
            {post.plainExcerpt}
          </p>
        )}

        <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-white/[0.07] pt-5 text-xs text-[#77819e]">
          <div className="flex items-center gap-2">
            {author?.avatar?.url ? (
              <UnoptimizedImage
                src={author.avatar.url}
                alt={getAuthorName(post)}
                width={30}
                height={30}
                className="size-[30px] rounded-full object-cover"
              />
            ) : (
              <span className="flex size-[30px] items-center justify-center rounded-full bg-indigo-500/15 text-xs text-indigo-300">
                {getAuthorName(post).charAt(0)}
              </span>
            )}
            <span>{getAuthorName(post)}</span>
          </div>

          {date && <span>{date}</span>}

          <span className="inline-flex items-center gap-1.5">
            <Clock3 size={14} />
            {post.readingTime} دقیقه مطالعه
          </span>
        </div>

        <Link
          href={`/blog/${post.slug}`}
          className="mt-7 inline-flex w-fit items-center gap-2 text-sm font-semibold text-indigo-300 transition-all hover:gap-3 hover:text-indigo-200"
        >
          <span>مطالعه مقاله</span>
          <ArrowLeft size={16} />
        </Link>
      </div>
    </article>
  );
}
