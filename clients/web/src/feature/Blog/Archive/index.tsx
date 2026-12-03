import {htmlToText} from "html-to-text";
import {BlogHeader, PostGrid} from "./components";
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

  const formattedPosts = posts.map((post) => ({
    ...post,
    plainExcerpt: htmlToText(post.excerpt || ""),
  }));

  return (
    <main className="container py-8 sm:py-12" dir="rtl">
      <BlogHeader/>

      <div className="mb-7 flex items-center justify-between gap-4">
        <div>
          <p className="mb-2 text-xs font-medium text-indigo-300">
            مجله Live Bid
          </p>
          <h2 className="text-xl font-bold text-white sm:text-2xl">
            دنیای مقاله ها
          </h2>
        </div>

        <span className="rounded-full border border-white/[0.07] bg-[#1b202c] px-3 py-2 text-xs text-[#a1a7b8]">
          {pageInfo.total.toLocaleString("fa-IR")} مقاله
        </span>
      </div>

      <PostGrid posts={formattedPosts} total={pageInfo.total}/>
    </main>
  );
}
