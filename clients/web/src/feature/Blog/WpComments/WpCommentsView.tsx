import { CommentTitle } from "./components/CommentTitle/CommentTitle";
import { CommentFilters } from "./components/CommentFilters/CommentFilters";
import { CommentsList } from "./components/CommentsList/CommentsList";
import { CommentForm } from "./components/CommentForm/CommentForm";
import { LoadMoreComments } from "./components/LoadMoreComments/LoadMoreComments";
import type { WpComment, WpCommentOrder } from "./types/wp-comment.type";

export interface WpCommentsViewProps {
  comments: WpComment[];
  total: number;
  order: WpCommentOrder;
  loading: boolean;
  loadingMore: boolean;
  error: boolean;
  hasMore: boolean;
  onOrderChange: (order: WpCommentOrder) => void;
  onLoadMore: () => void;
  onRetry: () => void;
  onSubmit: (content: string) => Promise<void> | void;
}

export function WpCommentsView({
  comments, total, order, loading, loadingMore, error, hasMore,
  onOrderChange, onLoadMore, onRetry, onSubmit,
}: WpCommentsViewProps) {
  return (
    <section
      className="container mt-16 space-y-5 text-left sm:mt-18 md:mt-20"
      aria-labelledby="wp-comments-title"
      dir="ltr"
      lang="en"
    >
      <div id="wp-comments-title" className="mb-1">
        <CommentTitle total={total} />
      </div>

      <CommentFilters order={order} onOrderChange={onOrderChange} />

      {error && comments.length === 0 ? (
        <div className="rounded-2xl bg-white/5 px-4 py-6 text-center">
          <p role="alert" className="text-sm text-destructive">Something went wrong while loading comments.</p>
          <button type="button" onClick={onRetry} className="mt-2 text-sm underline">Try again</button>
        </div>
      ) : (
        <CommentsList comments={comments} loading={loading} />
      )}

      <LoadMoreComments
        error={error && comments.length > 0}
        loading={loadingMore}
        hasMore={hasMore}
        onLoadMore={onLoadMore}
        onRetry={onRetry}
      />

      <div className="mt-16 space-y-5 border-t border-border/60 pt-8 sm:mt-18 md:mt-20" dir="ltr">
        <header className="space-y-1 text-left">
          <h3 className="text-lg font-semibold text-foreground">Leave a comment</h3>
          <p className="text-sm leading-6 text-foreground/70">Your comment will be reviewed before it is published.</p>
        </header>
        <CommentForm onSubmit={onSubmit} />
      </div>
    </section>
  );
}
