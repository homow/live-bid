"use client";

import {cn} from "@/lib/utils";
import Image from "next/image";
import {useState} from "react";
import {formatDate} from "@/lib";
import {htmlToText} from "html-to-text";
import type {WpComment} from "@/feature/Blog/WpComments";

export interface CommentNode extends WpComment {
  replies?: CommentNode[];
}

export interface CommentProps {
  comment: CommentNode;
  replies?: CommentNode[];
}

function CommentHeader(
  {
    comment,
    isReply,
  }: {
    comment: WpComment;
    isReply: boolean;
  }
) {
  const author = isReply
    ? comment.livebid_author?.display_name || comment.author_name || "Post team"
    : comment.livebid_author?.display_name || comment.author_name || "Guest";

  const avatar = comment.livebid_author?.avatar_url;
  const [avatarError, setAvatarError] = useState(false);

  const showAvatar = Boolean(avatar) && !avatarError;

  return (
    <div className="flex items-center gap-3">
      {showAvatar ? (
        <Image
          src={avatar!}
          alt={`${author}'s avatar`}
          width={36}
          height={36}
          className={cn(
            "size-9 shrink-0 rounded-full border object-cover",
            isReply ? "border-primary/50" : "border-border/60"
          )}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setAvatarError(true)}
        />
      ) : (
        <div
          aria-hidden="true"
          className={cn(
            "flex size-9 shrink-0 items-center justify-center rounded-full border text-sm font-semibold",
            isReply
              ? "border-primary/40 bg-primary/15 text-primary"
              : "border-border/60 bg-white/5 text-foreground"
          )}
        >
          {isReply ? "LB" : author.slice(0, 1).toUpperCase()}
        </div>
      )}

      <div className="flex min-w-0 flex-col items-start gap-1">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={cn(
              "text-sm text-foreground",
              isReply ? "font-semibold" : "font-medium"
            )}
          >
            {author}
          </span>

          {isReply && (
            <span className="inline-flex items-center rounded-full border border-primary/30 bg-primary/15 px-2.5 py-0.5 text-[10px] font-semibold tracking-wide text-primary">
              Staff
            </span>
          )}
        </div>

        <time
          dateTime={comment.date}
          className="text-xs font-medium text-foreground/75"
        >
          {formatDate(comment.date)}
        </time>
      </div>
    </div>
  );
}

export function Comment({comment, replies}: CommentProps) {
  const isReply = comment.parent !== 0;
  const nestedReplies = replies ?? comment.replies ?? [];

  return (
    <article className="space-y-3 text-left" dir="ltr">
      <CommentHeader comment={comment} isReply={isReply}/>

      <p
        className={cn(
          "whitespace-pre-wrap wrap-break-word text-sm leading-7 text-foreground/95",
          isReply ? "border-l border-border/70 pl-12 sm:pl-14" : "pl-12"
        )}
      >
        {htmlToText(comment.content.rendered)}
      </p>

      {nestedReplies.length > 0 && (
        <div className="ml-4 space-y-4 border-l border-border/70 pl-4 pt-1 sm:ml-5 sm:pl-5 md:ml-6 md:pl-6">
          {nestedReplies.map((reply) => (
            <Comment key={reply.id} comment={reply}/>
          ))}
        </div>
      )}
    </article>
  );
}
