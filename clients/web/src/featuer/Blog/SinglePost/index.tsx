import Image from 'next/image';
import WpRender from "@/Components/Ui/WpRender";
import {H1} from "@/Components/Ui/typography/typography";
import type {Post} from "@/featuer/Blog/SinglePost/types";
import {htmlToText} from "@nestjs-modules/mailer/dist/utils/html-to-text";

export default async function SinglePost({post}: {post: Post}) {
  return (
    <main className='py-20'>
      <article className='container space-y-4'>
        <H1 dir='rtl'>
          {post.title}
        </H1>

        <div className='w-full flex items-center justify-center'>
          <Image
            alt={post.featuredImage?.node?.altText ?? ''}
            src={post.featuredImage?.node?.sourceUrl ?? ''}
            width={post.featuredImage?.node?.mediaDetails.width ?? 1200}
            height={post.featuredImage?.node?.mediaDetails.height ?? 400}
          />
        </div>


        <p dir='rtl'>{htmlToText(post.excerpt)}</p>

        <WpRender dir='rtl' content={post.content}/>
      </article>
    </main>
  );
}
