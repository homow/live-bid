import Archive from "@/feature/Blog/Archive";

interface BlogPageProps {
  searchParams: Promise<{
    page?: string;
    tag?: string | string[];
    category?: string | string[];
  }>;
}

export default function BlogPage({searchParams}: BlogPageProps) {
  return (
    <main>
      <Archive searchParams={searchParams}/>
    </main>
  );
}
