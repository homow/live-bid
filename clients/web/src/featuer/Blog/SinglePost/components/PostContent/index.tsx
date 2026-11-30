import WpRender from "@/Components/Ui/WpRender";
import type {Post} from "@/featuer/Blog/SinglePost/types";

type PostContentProps = Pick<Post, 'content' | 'date' | 'modified'>;

export default function PostContent(
  {
    content,
    date,
    modified,
  }: PostContentProps
) {
  const publishedDate = new Date(date);
  const modifiedDate = new Date(modified);

  return (
    <section className="container">
      <div
        dir="rtl"
        className="mb-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-gray-500"
      >
        <time dateTime={publishedDate.toISOString()}>
          انتشار: {publishedDate.toLocaleDateString("en-US")}
        </time>

        {date !== modified && (
          <time dateTime={modifiedDate.toISOString()}>
            آخرین تغییر: {modifiedDate.toLocaleDateString("en-US")}
          </time>
        )}
      </div>

      <WpRender dir="rtl" content={content}/>
    </section>
  );
}
