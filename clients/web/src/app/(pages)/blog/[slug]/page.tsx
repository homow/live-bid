import {cache} from "react";
import type {Metadata} from "next";
import {notFound} from "next/navigation";
import SinglePost from "@/featuer/Blog/SinglePost";
import {SITE_NAME, SITE_URL} from "@/app/config/metadata";
import {ApolloClient, HttpLink, InMemoryCache} from "@apollo/client";
import {GET_POST_BY_SLUG} from "@/featuer/Blog/SinglePost/graphql/queries/get-post-by-slug";

export interface BlogPostPageProps {
  params: Promise<{
    slug: string;
  }>;
}

const getPost = cache(async (slug: string) => {
  const client = new ApolloClient({
    link: new HttpLink({
      uri: process.env.GRAPHQL_URL!,
      fetchOptions: {
        cache: "no-store",
      },
    }),
    cache: new InMemoryCache(),
  });

  const {data} = await client.query({
    query: GET_POST_BY_SLUG,
    variables: {slug},
    fetchPolicy: "no-cache",
  });

  return data?.post ?? null;
});

export async function generateMetadata(
  {
    params,
  }: BlogPostPageProps
): Promise<Metadata> {
  const {slug} = await params;
  const post = await getPost(slug);

  if (!post) {
    return {
      title: "Article Not Found",
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  const title = post.seoTitle || post.title;
  const description = post.seoDescription || post.excerpt;
  const canonicalUrl = new URL(`/blog/${post.slug}`, SITE_URL);
  const image = post.featuredImage?.node?.sourceUrl;

  return {
    title,
    description,

    alternates: {
      canonical: canonicalUrl,
    },

    openGraph: {
      type: "article",
      title,
      description,
      url: canonicalUrl,
      siteName: SITE_NAME,
      publishedTime: post.date,
      modifiedTime: post.modified,
      authors: post.author?.node?.name
        ? [post.author.node.name]
        : undefined,
      images: image
        ? [
          {
            url: image,
            alt: post.featuredImage?.node?.altText || post.title,
          },
        ]
        : undefined,
    },

    twitter: {
      card: image ? "summary_large_image" : "summary",
      title,
      description,
      images: image ? [image] : undefined,
    },

    robots: {
      index: post.robotsIndex,
      follow: post.robotsFollow,
    },
  };
}

export default async function BlogPostPage(
  {
    params,
  }: BlogPostPageProps
) {
  const {slug} = await params;
  const post = await getPost(slug);

  if (!post) {
    notFound();
  }

  return <SinglePost post={post}/>;
}
