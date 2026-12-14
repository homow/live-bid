import { WpComments } from "@/feature/Blog/WpComments";
import type {Post} from "@/feature/Blog/SinglePost/types";
import {PostAuthor, PostContent, PostHero, PostMeta, PostTags} from "./components";

interface SinglePostProps {
  post: Post;
}

export default function SinglePost({post}: SinglePostProps) {
  const featuredImage = post.featuredImage?.node;
  const image = featuredImage?.sourceUrl
    ? {
      src: featuredImage.sourceUrl,
      alt: featuredImage.altText || post.title,
    }
    : undefined;

  return (
    <article className="overflow-x-clip pt-20 pb-10 sm:py-12 md:py-20">
      <PostHero
        image={image}
        title={post.title}
        excerpt={post.excerpt}
        categories={post.categories}
      />

      <div className="container my-8 flex flex-wrap items-center justify-between gap-6">
        <PostAuthor author={post.author}/>
        <PostMeta
          readingTime={post.readingTime}
          commentCount={post.commentCount}
        />
      </div>

      <PostContent
        date={post.date}
        content={post.content}
        modified={post.modified}
      />

      <div className="container mt-10">
        <PostTags tags={post.tags}/>
      </div>
      <WpComments postId={post.databaseId} />
    </article>
  );
}
