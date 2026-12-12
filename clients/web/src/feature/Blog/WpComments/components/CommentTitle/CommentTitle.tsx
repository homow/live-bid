export interface CommentTitleProps {
  title?: string;
  description?: string;
  total?: number;
}

export function CommentTitle({
  title = "Comments",
  description = "Read the discussion and share your thoughts.",
  total,
}: CommentTitleProps) {
  return (
    <header className="space-y-1 text-left" dir="ltr">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="text-xl font-semibold tracking-tight text-foreground">{title}</h2>
        {typeof total === "number" && (
          <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-xs tabular-nums text-foreground/70">
            {total.toLocaleString("en-US")}
          </span>
        )}
      </div>
      <p className="text-sm leading-6 text-foreground/70">{description}</p>
    </header>
  );
}
