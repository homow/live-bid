import {PostHero, PostContent} from './components';
import type {Post} from "@/featuer/Blog/SinglePost/types";

export default async function SinglePost({post}: { post: Post }) {
  return (
    <main className='py-20'>
      <PostHero
        title={post.title}
        excerpt={post.excerpt}
        image={{
          alt: post.featuredImage?.node?.altText ?? '',
          src: post.featuredImage?.node?.sourceUrl ?? '',
        }}
      />

      <PostContent
        date={post.date}
        content={post.content}
        modified={post.modified}
      />
    </main>
  );
}
