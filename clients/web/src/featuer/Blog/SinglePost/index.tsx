import type {Post} from "@/featuer/Blog/SinglePost/types";
import {PostHero, PostContent, PostAuthor, PostCategories} from './components';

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

      <PostCategories categories={post.categories}/>

      <PostAuthor author={post.author}/>

      <PostContent
        date={post.date}
        content={post.content}
        modified={post.modified}
      />
    </main>
  );
}
