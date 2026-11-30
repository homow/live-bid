import {HeroPost} from './components';
import type {Post} from "@/featuer/Blog/SinglePost/types";

export default async function SinglePost({post}: { post: Post }) {
  return (
    <main className='py-20'>
      <HeroPost excerpt={post.excerpt} title={post.title} image={{
        alt: post.featuredImage?.node?.altText ?? '',
        src: post.featuredImage?.node?.sourceUrl ?? '',
      }}/>
    </main>
  );
}
