import {htmlToText} from "html-to-text";
import WpRender from "@/Components/Ui/WpRender";
import {H1} from "@/Components/Ui/typography/typography";
import type {Post} from "@/featuer/Blog/SinglePost/types";
import UnoptimizedImage from "@/Components/Ui/UnoptimizedImage";

export default async function SinglePost({post}: { post: Post }) {
  return (
    <main className='py-20'>
      <article className='container space-y-4'>
        <H1 dir='rtl' className='my-4'>
          {post.title}
        </H1>

        <p dir='rtl'>{htmlToText(post.excerpt)}</p>

        <div className="relative w-full overflow-hidden rounded-4xl">
          <UnoptimizedImage
            alt={post.featuredImage?.node?.altText ?? ''}
            src={post.featuredImage?.node?.sourceUrl ?? ''}
            width={1600}
            height={900}
            loading="eager"
            sizes="100vw"
            className="block w-full h-auto max-h-[70vh] object-contain rounded-4xl"
          />
        </div>

        <WpRender dir='rtl' content={post.content}/>
      </article>
    </main>
  );
}
