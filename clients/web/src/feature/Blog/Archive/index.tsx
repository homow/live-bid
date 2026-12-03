import Link from "next/link";
import {BlogHeader} from "./components";
import {GET_POSTS} from "./graphql/queries/get-posts";
import {ApolloClient, HttpLink, InMemoryCache} from "@apollo/client";

export default async function Archive() {
  const client = new ApolloClient({
    link: new HttpLink({
      uri: process.env.GRAPHQL_URL,
      fetchOptions: {
        cache: "no-store",
      },
    }),
    cache: new InMemoryCache(),
  });

  const result = await client.query({
    query: GET_POSTS,
    fetchPolicy: "no-cache",
  });

  if (!result.data) {
    throw new Error("Failed to fetch blog posts.");
  }

  const {posts, pageInfo} = result.data.posts;

  return (
    <section className="container py-12" dir="rtl">
      <BlogHeader/>

      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">آخرین مقالات</h1>
        <span className="text-sm text-gray-500">
          {pageInfo.total} مقاله
        </span>
      </div>

      {posts.length ? (
        <ul className="grid gap-4">
          {posts.map((post) => (
            <li
              key={post.databaseId}
              className="rounded-xl border border-gray-200 p-4"
            >
              <Link
                href={`/blog/${post.slug}`}
                className="font-semibold transition-colors hover:text-primary"
              >
                {post.title}
              </Link>
              {post.excerpt && (
                <p className="mt-2 line-clamp-3 text-sm text-gray-600">
                  {post.excerpt}
                </p>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-gray-500">مقاله ای برای نمایش وجود ندارد.</p>
      )}
    </section>
  );
}
