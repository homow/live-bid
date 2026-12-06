import type {Post} from "@/feature/Blog/SinglePost/types";

type PostMetaProps = Pick<Post, "readingTime" | "commentCount">;

export default function PostMeta(
  {
    readingTime,
    commentCount,
  }: PostMetaProps
) {
  return (
    <div
      dir="ltr"
      className="flex flex-col-reverse items-start gap-x-4 gap-y-2 text-sm text-gray-500"
    >
      {readingTime > 0 && (
        <span>Reading time: {readingTime} min</span>
      )}

      <span>Comments: {commentCount}</span>
    </div>
  );
}
