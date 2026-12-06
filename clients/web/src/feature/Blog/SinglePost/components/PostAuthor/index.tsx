import type {Post} from "@/feature/Blog/SinglePost/types";
import UnoptimizedImage from "@/Components/Ui/UnoptimizedImage";
import {getAuthorName} from "@/feature/Blog/Archive/utils";

type PostAuthorProps = Pick<Post, "author">;

export default function PostAuthor({author}: PostAuthorProps) {
  const authorData = author?.node;

  if (!authorData) return null;

  const displayName = getAuthorName({author});

  return (
    <div className="flex items-center gap-3">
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
        <span className="text-sm text-gray-500">Author</span>
        <span className="font-medium">{displayName}</span>
      </div>
    </div>
  );
}
