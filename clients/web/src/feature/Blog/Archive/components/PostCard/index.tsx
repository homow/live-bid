import Link from "next/link";
import type {ArchivePostView} from "../../types";
import {getAuthorName} from "@/feature/Blog/Archive/utils";
import {ArrowRight, Clock3, MessageCircle} from "lucide-react";
import UnoptimizedImage from "@/Components/Ui/UnoptimizedImage";

interface PostCardProps {
  post: ArchivePostView;
}

function formatDate(date: string) {
  const value = new Date(date);

  if (Number.isNaN(value.getTime())) return null;

  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(value);
}

export default function PostCard({post}: PostCardProps) {
  const image = post.featuredImage?.node;
  const category = post.categories.nodes[0];
  const author = post.author?.node;
  const date = formatDate(post.date);

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-white/[0.07] bg-[#1b202c] transition-all duration-300 hover:-translate-y-1 hover:border-indigo-400/30 hover:shadow-xl hover:shadow-black/20">
      <Link
        href={`/blog/${post.slug}`}
        aria-label={post.title}
        className="relative block aspect-video overflow-hidden bg-[#111827]"
      >
        {image ? (
          <UnoptimizedImage
            src={image.sourceUrl}
            alt={image.altText || post.title}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
        ) : (
          <div className="absolute inset-0 bg-linear-to-br from-indigo-950 via-[#1b202c] to-violet-950"/>
        )}

        <div className="absolute inset-0 bg-linear-to-t from-black/30 to-transparent opacity-60"/>

        {category && (
          <span className="absolute right-4 top-4 rounded-full border border-white/10 bg-black/40 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-md">
            {category.name}
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="mb-3 flex items-center gap-3 text-xs text-[#77819e]">
          {date && <span>{date}</span>}
          <span className="size-1 rounded-full bg-indigo-400"/>
          <span className="inline-flex items-center gap-1.5">
            <Clock3 size={13}/>
            {post.readingTime} Minutes
          </span>
        </div>

        <Link href={`/blog/${post.slug}`} className="group/title">
          <h3 className="line-clamp-2 text-lg font-bold leading-8 text-white transition-colors group-hover/title:text-indigo-300">
            {post.title}
          </h3>
        </Link>

        {post.plainExcerpt && (
          <p className="mt-3 line-clamp-3 text-sm leading-7 text-[#a1a7b8]">
            {post.plainExcerpt}
          </p>
        )}

        <div className="mt-auto flex items-center justify-between gap-3 border-t border-white/[0.07] pt-4">
          <div className="flex min-w-0 items-center gap-2 text-xs text-[#77819e]">
            {author?.avatar?.url ? (
              <UnoptimizedImage
                src={author.avatar.url}
                alt={getAuthorName(post)}
                width={28}
                height={28}
                className="size-7 shrink-0 rounded-full object-cover"
              />
            ) : (
              <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-indigo-500/15 text-indigo-300">
                {getAuthorName(post).charAt(0)}
              </span>
            )}
            <span className="truncate">{getAuthorName(post)}</span>
          </div>

          <div className="flex shrink-0 items-center gap-3 text-xs text-[#77819e]">
            {post.commentCount > 0 && (
              <span className="inline-flex items-center gap-1">
                <MessageCircle size={13}/>
                {post.commentCount}
              </span>
            )}

            <span className="inline-flex items-center gap-1 font-semibold text-indigo-300 transition-all group-hover:gap-2">
              Read
              <ArrowRight size={14}/>
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}
