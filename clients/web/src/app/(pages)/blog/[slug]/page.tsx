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
    <main className='my-40'>
      <h1>جزئیات مقاله</h1>
      <p>Slug: {slug}</p>
    </main>
  );
}
