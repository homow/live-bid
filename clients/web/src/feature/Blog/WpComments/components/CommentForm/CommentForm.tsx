"use client";

import {useState} from "react";
import type {ComponentProps} from "react";
import {Button} from "@/Components/Ui/button/button";

export interface CommentFormProps {
  loading?: boolean;
  onSubmit: (content: string) => Promise<void> | void;
}

export function CommentForm({loading = false, onSubmit}: CommentFormProps) {
  const [content, setContent] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const trimmed = content.trim();
  const disabled = loading || submitting;

  async function handleSubmit(
    event: Parameters<NonNullable<ComponentProps<"form">["onSubmit"]>>[0]
  ) {
    event.preventDefault();
    if (disabled) return;

    if (trimmed.length < 3) {
      setError("Your comment must be at least 3 characters long.");
      return;
    }
    if (trimmed.length > 1000) {
      setError("Your comment cannot exceed 1,000 characters.");
      return;
    }

    setError(null);
    setSubmitting(true);
    try {
      await onSubmit(trimmed);
      setContent("");
    } catch (cause) {
      const message = cause instanceof Error ? cause.message.toLowerCase() : "";
      const isAuthError =
        message.includes("access token") ||
        message.includes("unauthorized") ||
        message.includes("unauthenticated") ||
        message.includes("jwt expired") ||
        message.includes("authentication");

      setError(
        isAuthError
          ? "Please log in to leave a comment."
          : "Could not submit your comment. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-3xl space-y-4 text-left" dir="ltr" lang="en">
      <div className="space-y-2">
        <label htmlFor="wp-comment-content" className="block text-sm font-medium text-foreground">Your comment</label>
        <textarea
          id="wp-comment-content"
          value={content}
          onChange={(event) => {
            setContent(event.target.value);
            if (error) setError(null);
          }}
          rows={5}
          minLength={3}
          maxLength={1000}
          placeholder="Share your thoughts about this post..."
          disabled={disabled}
          aria-invalid={Boolean(error)}
          aria-describedby="wp-comment-help wp-comment-error"
          className="w-full resize-y rounded-xl border border-border bg-background px-4 py-3 text-left text-sm leading-7 text-foreground outline-none transition placeholder:text-foreground/70 focus:border-primary focus:ring-2 focus:ring-primary/20 disabled:cursor-not-allowed disabled:opacity-60"
        />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <p id="wp-comment-help" className="text-xs text-foreground/70">3–1,000 characters</p>
          {error && <p id="wp-comment-error" role="alert" className="text-xs text-rose-500">{error}</p>}
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs tabular-nums text-foreground/70">{content.length.toLocaleString("en-US")} / 1,000</span>
          <Button type="submit" disabled={disabled || trimmed.length < 3}>{submitting ? "Submitting..." : "Post comment"}</Button>
        </div>
      </div>
    </form>
  );
}
