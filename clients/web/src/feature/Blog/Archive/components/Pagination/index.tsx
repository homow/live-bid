"use client";

import {useMemo, useCallback} from "react";
import {Button} from "@/Components/Ui/button/button";
import {usePathname, useRouter, useSearchParams} from "next/navigation";
import {ChevronLeft, ChevronRight, MoreHorizontal} from "lucide-react";

interface PaginationProps {
  currentPage: number;
  totalPages: number;
}

type PageItem = number | "ellipsis-start" | "ellipsis-end";

export default function Pagination(
  {
    currentPage,
    totalPages,
  }: PaginationProps
) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const pages = useMemo<PageItem[]>(() => {
    if (totalPages <= 7) {
      return Array.from({length: totalPages}, (_, index) => index + 1);
    }

    const items: PageItem[] = [1];

    const start = Math.max(2, currentPage - 1);
    const end = Math.min(totalPages - 1, currentPage + 1);

    if (start > 2) {
      items.push("ellipsis-start");
    }

    for (let page = start; page <= end; page++) {
      items.push(page);
    }

    if (end < totalPages - 1) {
      items.push("ellipsis-end");
    }

    items.push(totalPages);

    return items;
  }, [currentPage, totalPages]);

  const navigateToPage = useCallback(
    (page: number) => {
      if (page < 1 || page > totalPages || page === currentPage) {
        return;
      }

      const params = new URLSearchParams(searchParams.toString());

      if (page === 1) {
        params.delete("page");
      } else {
        params.set("page", String(page));
      }

      const query = params.toString();

      router.push(
        `${pathname}${query ? `?${query}` : ""}#articles`,
      );
    },
    [currentPage, pathname, router, searchParams, totalPages],
  );

  if (totalPages <= 1) {
    return null;
  }

  return (
    <nav
      aria-label="Articles Pagination"
      className="mt-12 flex flex-col items-center gap-5 border-t border-white/[0.07] pt-8"
    >
      <div className="flex flex-wrap items-center justify-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="default"
          disabled={currentPage === 1}
          onClick={() => navigateToPage(currentPage - 1)}
          aria-label="Previous Page"
          className="gap-2 border-white/10 text-[#a1a7b8] hover:border-indigo-400/40 hover:text-white"
        >
          <ChevronLeft size={16}/>
          <span className="hidden sm:inline">Previous</span>
        </Button>

        <div className="flex items-center gap-1.5">
          {pages.map((item) => {
            if (typeof item !== "number") {
              return (
                <span
                  key={item}
                  aria-hidden="true"
                  className="flex size-9 items-center justify-center text-[#77819e]"
                >
                  <MoreHorizontal size={18}/>
                </span>
              );
            }

            const isActive = item === currentPage;

            return (
              <Button
                key={item}
                type="button"
                variant={isActive ? "default" : "outline"}
                size="icon"
                onClick={() => navigateToPage(item)}
                aria-label={`Page ${item}`}
                aria-current={isActive ? "page" : undefined}
                className={
                  isActive
                    ? "border-indigo-400! bg-indigo-500! text-white! shadow-lg! shadow-indigo-500/20!"
                    : "border-white/10 text-[#a1a7b8] hover:border-indigo-400/40 hover:text-white"
                }
              >
                {item.toLocaleString("en-US")}
              </Button>
            );
          })}
        </div>

        <Button
          type="button"
          variant="outline"
          size="default"
          disabled={currentPage === totalPages}
          onClick={() => navigateToPage(currentPage + 1)}
          aria-label="Next Page"
          className="gap-2 border-white/10 text-[#a1a7b8] hover:border-indigo-400/40 hover:text-white"
        >
          <span className="hidden sm:inline">Next</span>
          <ChevronRight size={16}/>
        </Button>
      </div>

      <p className="text-xs text-[#77819e]">
        Page{" "}
        <span className="font-semibold text-indigo-300">
          {currentPage.toLocaleString("en-US")}
        </span>
        {" "}of{" "}
        <span className="font-semibold text-white">
          {totalPages.toLocaleString("en-US")}
        </span>
      </p>
    </nav>
  );
}
