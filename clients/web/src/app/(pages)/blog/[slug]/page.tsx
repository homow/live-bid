interface BlogPostPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export default async function BlogPostPage(
  {
    params,
  }: BlogPostPageProps
) {
  const {slug} = await params;

  return (
    <main className="py-20">
      <h1>Post Details</h1>
      <p>Slug: {slug}</p>
    </main>
  );
}
