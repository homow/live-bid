import type { Post } from "@/featuer/Blog/SinglePost/types";
import {
  PostAuthor,
  PostContent,
  PostHero,
  PostMeta,
  PostTags,
} from "./components";

interface SinglePostProps {
  post: Post;
}

export default function SinglePost({ post }: SinglePostProps) {
  const featuredImage = post.featuredImage?.node;
  const image = featuredImage?.sourceUrl
    ? {
        src: featuredImage.sourceUrl,
        alt: featuredImage.altText || post.title,
      }
    : undefined;

  return (
    <article className="overflow-x-clip py-12 md:py-20">
      <PostHero
        title={post.title}
        excerpt={post.excerpt}
        categories={post.categories}
        image={image}
      />

      <div className="container my-8 flex flex-wrap items-center justify-between gap-6">
        <PostAuthor author={post.author} />
        <PostMeta
          readingTime={post.readingTime}
          commentCount={post.commentCount}
        />
      </div>

      <PostContent
        date={post.date}
        modified={post.modified}
        content={post.content}
      />

      <div className="container mt-10">
        <PostTags tags={post.tags} />
      </div>
    </article>
  );
}
