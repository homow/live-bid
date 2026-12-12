import { Comment } from "../Comment/Comment";
import type { WpComment } from "../../types/wp-comment.type";

type WpCommentNode = WpComment & { replies: WpCommentNode[] };

export interface CommentsListProps {
  comments: WpComment[];
  loading?: boolean;
}

function buildCommentTree(comments: WpComment[]): WpCommentNode[] {
  const nodes = new Map<number, WpCommentNode>();

  for (const comment of comments) {
    nodes.set(comment.id, { ...comment, replies: [] });
  }

  const roots: WpCommentNode[] = [];
  for (const node of nodes.values()) {
    if (node.parent === 0) {
      roots.push(node);
    } else {
      const parent = nodes.get(node.parent);
      if (parent) parent.replies.push(node);
    }
  }

  return roots;
}

export function CommentsList({ comments, loading = false }: CommentsListProps) {
  const tree = buildCommentTree(comments);

  if (loading && tree.length === 0) {
    return (
      <div className="space-y-6" aria-label="Loading comments" dir="ltr">
        {[0, 1, 2].map((item) => (
          <div key={item} className="flex animate-pulse gap-3">
            <div className="size-9 shrink-0 rounded-full bg-white/10" />
            <div className="min-w-0 flex-1 space-y-2 pt-1">
              <div className="h-3 w-1/4 rounded bg-white/10" />
              <div className="h-3 w-4/5 rounded bg-white/10" />
              <div className="h-3 w-2/3 rounded bg-white/10" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (tree.length === 0) {
    return (
      <div className="flex items-center gap-3 rounded-2xl bg-white/5 px-4 py-6 text-left" dir="ltr">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-full border border-border/60 text-lg text-muted-foreground" aria-hidden="true">
          “ ”
        </div>
        <div>
          <p className="font-semibold text-foreground">No comments yet</p>
          <p className="mt-0.5 text-sm text-muted-foreground">
            Be the first to share your thoughts.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6" dir="ltr">
      {tree.map((comment) => (
        <Comment key={comment.id} comment={comment} replies={comment.replies} />
      ))}
    </div>
  );
}
