import SinglePost from "@/featuer/Blog/SinglePost";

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
      <SinglePost slug={slug}/>
    </main>
  );
}
