import { Button } from "@/Components/Ui/button/button";

export interface LoadMoreCommentsProps {
  loading: boolean;
  error?: boolean;
  hasMore: boolean;
  onLoadMore: () => void;
  onRetry: () => void;
}

export function LoadMoreComments({ loading, error = false, hasMore, onLoadMore, onRetry }: LoadMoreCommentsProps) {
  if (error) {
    return (
      <div className="py-4 text-center" dir="ltr">
        <p role="alert" className="text-sm text-destructive">Could not load comments.</p>
        <button type="button" className="mt-2 text-sm underline" onClick={onRetry}>Try again</button>
      </div>
    );
  }

  if (!hasMore) return null;

  return (
    <div className="flex flex-col items-center gap-2 py-6" dir="ltr">
      <Button type="button" variant="default" onClick={onLoadMore} disabled={loading}>
        {loading ? "Loading..." : "Load more comments"}
      </Button>
      {loading && <p className="text-center text-sm text-foreground/70" role="status">Loading comments...</p>}
    </div>
  );
}
