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
  const dateFormatter = new Intl.DateTimeFormat("fa-IR", {
    timeZone: "Asia/Tehran",
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });

  const publishedDate = new Date(date);
  const modifiedDate = new Date(modified);

  const formatDate = (value: Date) => dateFormatter.format(value);

  return (
    <section className="container">
      <div
        dir="rtl"
        className="divide-x divide-gray-400 mb-8 flex flex-wrap items-center gap-y-2 text-sm text-gray-500"
      >
        <time className='pl-3' dateTime={publishedDate.toISOString()}>
          انتشار: {formatDate(publishedDate)}
        </time>

        {date !== modified && (
          <time className='pr-3' dateTime={modifiedDate.toISOString()}>
            آخرین تغییر: {formatDate(modifiedDate)}
          </time>
        )}
      </div>

      <WpRender dir="rtl" content={content}/>
    </section>
  );
}
