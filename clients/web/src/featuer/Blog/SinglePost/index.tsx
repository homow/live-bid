import type {SinglePostProps} from "./types";
import {GET_POST_BY_SLUG} from "./graphql/queries/get-post-by-slug";
import {ApolloClient, HttpLink, InMemoryCache} from "@apollo/client";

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
    <article>
      <h1>{post.title}</h1>
    </article>
  );
}
