import {htmlToText} from "html-to-text";
import {GET_TAGS} from "./graphql/queries/get-tags";
import {GET_POSTS} from "./graphql/queries/get-posts";
import type {ArchiveTag} from "./graphql/queries/get-tags";
import {GET_CATEGORIES} from "./graphql/queries/get-categories";
import {ApolloClient, HttpLink, InMemoryCache} from "@apollo/client";
import {BlogHeader, PostGrid, ArchiveFilters, Pagination} from "./components";

interface ArchiveProps {
  searchParams: Promise<{
    category?: string | string[];
    tag?: string | string[];
    page?: string;
    orderBy?: string;
    sortBy?: string;
  }>;
}

/**
 * Parses one or more raw search-param values into a de-duplicated
 * array of positive integers.
 *
 * @param value - A single string or array of strings from the URL.
 * @returns {number[]} Unique positive safe integers.
 */
function parseIds(value?: string | string[]): number[] {
  if (!value) return [];

  const values = Array.isArray(value) ? value : [value];

  return [...new Set(
    values
      .map(Number)
      .filter((id) => Number.isSafeInteger(id) && id > 0),
  )];
}

/**
 * Blog archive page.
 *
 * Fetches a paginated list of WordPress posts with optional category
 * and tag filters, converts excerpts to plain text, and renders the
 * blog header, filters, and post grid.
 */
export default async function Archive({searchParams}: ArchiveProps) {
  const params = await searchParams;

  const categoryIds = parseIds(params.category);
  const tags = parseIds(params.tag);

  const requestedPage = Number(params.page);
  const page =
    Number.isSafeInteger(requestedPage) && requestedPage > 0
      ? requestedPage
      : 1;

  const orderBy =
    params.orderBy === "created_at" ? "created_at" : "updated_at";

  const sortBy = params.sortBy === "asc" ? "asc" : "desc";

  const client = new ApolloClient({
    link: new HttpLink({
      uri: process.env.GRAPHQL_URL,
      fetchOptions: {
        cache: "no-store",
      },
    }),
    cache: new InMemoryCache(),
  });

  const [result, categoriesResult, tagsResult] = await Promise.all([
    client.query({
      query: GET_POSTS,
      variables: {
        input: {
          page,
          limit: 7,
          orderBy,
          sortBy,
          ...(categoryIds.length ? {categories: categoryIds} : {}),
          ...(tags.length ? {tags} : {}),
        },
      },
      fetchPolicy: "no-cache",
    }),
    client.query({
      query: GET_CATEGORIES,
      fetchPolicy: "no-cache",
    }),
    client.query({
      query: GET_TAGS,
      fetchPolicy: "no-cache",
    }),
  ]);

  if (!result.data || !categoriesResult.data || !tagsResult.data) {
    throw new Error("Failed to fetch blog archive data.");
  }

  const {posts, pageInfo} = result.data.posts;
  const categories = categoriesResult.data.postCategories;
  const availableTags: ArchiveTag[] = tagsResult.data.postTags;

  const formattedPosts = posts.map((post) => ({
    ...post,
    plainExcerpt: htmlToText(post.excerpt || ""),
  }));

  return (
    <main className="container py-14">
      <BlogHeader/>

      <div className="mb-7 flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="mb-2 text-xs font-medium text-indigo-300">
            Live Bid Blog
          </p>

          <h2 className="text-lg font-bold leading-snug text-white sm:text-xl lg:text-2xl">
            Explore the World of Articles
          </h2>
        </div>

        <span className="shrink-0 whitespace-nowrap rounded-full border border-white/[0.07] bg-[#1b202c] px-2.5 py-1.5 text-[11px] text-[#a1a7b8] sm:px-3 sm:py-2 sm:text-xs">
          {pageInfo.total.toLocaleString("en-US")} articles
        </span>
      </div>

      <ArchiveFilters categories={categories} tags={availableTags}/>

      <PostGrid posts={formattedPosts} total={pageInfo.total}/>

      <Pagination
        currentPage={page}
        totalPages={pageInfo.totalPages}
      />
    </main>
  );
}
