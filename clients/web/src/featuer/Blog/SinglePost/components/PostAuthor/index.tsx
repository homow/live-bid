import type {Post} from "@/featuer/Blog/SinglePost/types";
import UnoptimizedImage from "@/Components/Ui/UnoptimizedImage";

type PostAuthorProps = Pick<Post, "author">;

export default function PostAuthor({author}: PostAuthorProps) {
  const authorData = author?.node;

  if (!authorData) return null;

  const fullName = [authorData.firstName, authorData.lastName]
    .filter(Boolean)
    .join(" ")
    .trim();
  const displayName = fullName || authorData.name;

  return (
    <div dir="rtl" className="flex items-center gap-3">
      {authorData.avatar.url && (
        <UnoptimizedImage
          src={authorData.avatar.url}
          alt={displayName}
          width={48}
          height={48}
          className="size-12 rounded-full object-cover"
        />
      )}

      <div className="flex flex-col">
        <span className="text-sm text-gray-500">نویسنده</span>
        <span className="font-medium">{displayName}</span>
      </div>
    </div>
  );
}
