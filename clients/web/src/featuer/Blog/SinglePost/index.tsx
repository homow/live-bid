import Image from 'next/image';
import type {SinglePostProps} from "./types";
import WpRender from "@/Components/Ui/WpRender";
import {H1} from "@/Components/Ui/typography/typography";
import {GET_POST_BY_SLUG} from "./graphql/queries/get-post-by-slug";
import {ApolloClient, HttpLink, InMemoryCache} from "@apollo/client";
import {htmlToText} from "@nestjs-modules/mailer/dist/utils/html-to-text";

export default async function SinglePost({slug}: SinglePostProps) {
  const client = new ApolloClient({
    link: new HttpLink({
      uri: "http://localhost:3001/graphql",
      fetchOptions: {
        cache: "no-store",
      },
    }),
    cache: new InMemoryCache(),
  });

  const {data} = await client.query({
    query: GET_POST_BY_SLUG,
    variables: {slug},
  });

  const post = data?.post;

  if (!post) return null;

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
