import type {Post} from "@/featuer/Blog/SinglePost/types";
import UnoptimizedImage from "@/Components/Ui/UnoptimizedImage";

type PostAuthorProps = Pick<Post, "author">;

export default function PostAuthor({author}: PostAuthorProps) {
  const authorData = author?.node;

  if (!authorData) return null;

  return (
    <div dir="rtl" className="py-2 flex items-center gap-2 container">
      <UnoptimizedImage
        src={authorData.avatar.url}
        alt={authorData.name}
        width={48}
        height={48}
        className="size-12 rounded-full object-cover"
      />

      <div className="flex flex-col">
        <span className="text-sm text-gray-500">نویسنده</span>
        <span className="font-medium">{authorData.firstName} {authorData.lastName}</span>
      </div>
    </div>
  );
}
