import {htmlToText} from "html-to-text";
import {GET_POSTS} from "./graphql/queries/get-posts";
import {BlogHeader, PostGrid, ArchiveFilters} from "./components";
import {ApolloClient, HttpLink, InMemoryCache} from "@apollo/client";

interface ArchiveProps {
  searchParams: Promise<{
    category?: string | string[];
    tag?: string | string[];
    page?: string;
  }>;
}

function parseIds(value?: string | string[]): number[] {
  if (!value) return [];

  const values = Array.isArray(value) ? value : [value];

  return [...new Set(
    values
      .map(Number)
      .filter((id) => Number.isSafeInteger(id) && id > 0),
  )];
}

export default async function Archive({searchParams}: ArchiveProps) {
  const params = await searchParams;

  const categories = parseIds(params.category);
  const tags = parseIds(params.tag);

  const requestedPage = Number(params.page);
  const page =
    Number.isSafeInteger(requestedPage) && requestedPage > 0
      ? requestedPage
      : 1;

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
    variables: {
      input: {
        page,
        limit: 5,
        orderBy: "updated_at",
        sortBy: "desc",
        ...(categories.length ? {categories} : {}),
        ...(tags.length ? {tags} : {}),
      },
    },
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
    <main className="container py-14" dir="rtl">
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

      <ArchiveFilters posts={formattedPosts}/>

      <PostGrid posts={formattedPosts} total={pageInfo.total}/>
    </main>
  );
}
