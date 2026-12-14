import { SortSelect } from "@/Components/Ui/sort-select";
import type { WpCommentOrder } from "../../types/wp-comment.type";

export interface CommentFiltersProps {
  order: WpCommentOrder;
  onOrderChange: (order: WpCommentOrder) => void;
}

const options = [
  { label: "Newest first", value: "desc" },
  { label: "Oldest first", value: "asc" },
];

export function CommentFilters({ order, onOrderChange }: CommentFiltersProps) {
  return (
    <div className="overflow-x-auto rounded-2xl bg-white/[0.04] px-4 py-3" dir="ltr">
      <div className="flex min-w-full items-center gap-4">
        <span className="shrink-0 whitespace-nowrap text-sm font-medium text-foreground/75">Sort by</span>
        <div className="w-48 shrink-0">
          <SortSelect
            label="Order"
            value={order}
            options={options}
            onValueChange={(value) => onOrderChange(value as WpCommentOrder)}
          />
        </div>
      </div>
    </div>
  );
}
