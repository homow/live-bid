import WpRender from "@/Components/Ui/WpRender";
import type {Post} from "@/feature/Blog/SinglePost/types";

type PostContentProps = Pick<Post, "content" | "date" | "modified">;

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  timeZone: "UTC",
  year: "numeric",
  month: "long",
  day: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

function formatDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return null;

  return {
    dateTime: date.toISOString(),
    label: dateFormatter.format(date),
  };
}

export default function PostContent(
  {
    content,
    date,
    modified,
  }: PostContentProps
) {
  const publishedDate = formatDate(date);
  const updatedDate = modified !== date ? formatDate(modified) : null;

  return (
    <section className="container">
      {(publishedDate || updatedDate) && (
        <div
          dir="ltr"
          className="mb-8 flex flex-col items-start gap-x-3 gap-y-2 text-sm text-gray-500"
        >
          {publishedDate && (
            <time dateTime={publishedDate.dateTime}>
              Published: {publishedDate.label}
            </time>
          )}

          {updatedDate && (
            <time dateTime={updatedDate.dateTime}>
              Last updated: {updatedDate.label}
            </time>
          )}
        </div>
      )}

      <WpRender dir="ltr" content={content}/>
    </section>
  );
}
