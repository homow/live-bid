"use client";

import {
  X,
  Check,
  Filter,
  Search,
  FolderOpen,
  ChevronDown,
  Tag as TagIcon,
} from "lucide-react";
import {cn} from "@/lib/utils";
import type {ArchiveTag} from "../../graphql/queries/get-tags";
import type {Category} from "../../graphql/queries/get-categories";
import {useCallback, useMemo, useState, type ReactNode} from "react";
import {usePathname, useRouter, useSearchParams} from "next/navigation";

interface ArchiveFiltersProps {
  categories: Category[];
  tags: ArchiveTag[];
}

interface FilterOption {
  databaseId: number;
  name: string;
  count?: number;
}

interface FilterGroupProps {
  title: string;
  icon: ReactNode;
  items: FilterOption[];
  selectedIds: number[];
  onToggle: (id: number) => void;
  searchPlaceholder: string;
  emptyLabel: string;
}

function FilterGroup(
  {
    title,
    icon,
    items,
    selectedIds,
    onToggle,
    searchPlaceholder,
    emptyLabel,
  }: FilterGroupProps
) {
  const [search, setSearch] = useState("");
  const [expanded, setExpanded] = useState(true);

  const filteredItems = useMemo(() => {
    const normalizedSearch = search.trim().toLocaleLowerCase();

    if (!normalizedSearch) return items;

    return items.filter((item) =>
      item.name.toLocaleLowerCase().includes(normalizedSearch),
    );
  }, [items, search]);

  return (
    <div className="min-w-0 rounded-xl border border-white/[0.07] bg-[#111722]/70 p-3 sm:p-4">
      <button
        type="button"
        onClick={() => setExpanded((value) => !value)}
        aria-expanded={expanded}
        className="flex w-full items-center justify-between gap-3 text-left"
      >
        <span className="flex min-w-0 items-center gap-2.5">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-indigo-400/10 text-indigo-300">
            {icon}
          </span>

          <span className="truncate text-sm font-semibold text-white">
            {title}
          </span>

          <span className="rounded-full bg-white/6 px-2 py-0.5 text-[10px] tabular-nums text-[#a1a7b8]">
            {selectedIds.length > 0
              ? `${selectedIds.length} selected`
              : items.length}
          </span>
        </span>

        <ChevronDown
          size={16}
          className={`shrink-0 text-[#8992aa] transition-transform ${
            expanded ? "rotate-180" : ""
          }`}
        />
      </button>

      {expanded && (
        <div className="mt-3">
          <div className="relative">
            <Search
              size={15}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#77819e]"
            />

            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={searchPlaceholder}
              className="h-10 w-full rounded-lg border border-white/[0.07] bg-[#0c111b] pl-9 pr-3 text-xs text-white outline-none transition placeholder:text-[#68728b] focus:border-indigo-400/50 focus:ring-2 focus:ring-indigo-400/10"
            />
          </div>

          <div className="mt-2 max-h-52 overflow-y-auto overscroll-contain pr-1 [scrollbar-color:#394258_transparent] scrollbar-thin">
            {filteredItems.length > 0 ? (
              <div className="grid grid-cols-1 gap-1 sm:grid-cols-2">
                {filteredItems.map((item) => {
                  const active = selectedIds.includes(item.databaseId);

                  return (
                    <button
                      key={item.databaseId}
                      type="button"
                      aria-pressed={active}
                      onClick={() => onToggle(item.databaseId)}
                      className={`flex min-w-0 items-center gap-2 rounded-lg border px-2.5 py-2.5 text-left text-xs transition ${
                        active
                          ? "border-indigo-400/30 bg-indigo-500/10 text-indigo-200"
                          : "border-transparent text-[#a1a7b8] hover:border-white/[0.07] hover:bg-white/4 hover:text-white"
                      }`}
                    >
                      <span
                        className={cn(
                          'flex size-4 shrink-0 items-center justify-center rounded border transition',
                          active
                            ? "border-indigo-400 bg-indigo-400 text-[#101522]"
                            : "border-[#515b72] bg-transparent"
                        )
                        }
                      >
                        {active && <Check size={11} strokeWidth={3}/>}
                      </span>

                      <span className="min-w-0 flex-1 truncate">
                        {item.name.toLowerCase() === "uncategorized"
                          ? "Uncategorized"
                          : item.name}
                      </span>

                      {typeof item.count === "number" && (
                        <span className="shrink-0 text-[10px] tabular-nums text-[#77819e]">
                          {item.count.toLocaleString("en-US")}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            ) : (
              <p className="px-2 py-5 text-center text-xs text-[#77819e]">
                {search.trim() ? "No matching results" : emptyLabel}
              </p>
            )}
          </div>

          <p className="mt-2 text-[10px] text-[#68728b]">
            {filteredItems.length} of {items.length} options
          </p>
        </div>
      )}
    </div>
  );
}

export default function ArchiveFilters(
  {
    categories,
    tags,
  }: ArchiveFiltersProps
) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const selectedCategories = useMemo(
    () => [...new Set(
      searchParams
        .getAll("category")
        .map(Number)
        .filter((id) => Number.isSafeInteger(id) && id > 0),
    )],
    [searchParams],
  );

  const selectedTags = useMemo(
    () => [...new Set(
      searchParams
        .getAll("tag")
        .map(Number)
        .filter((id) => Number.isSafeInteger(id) && id > 0),
    )],
    [searchParams],
  );

  const orderBy =
    searchParams.get("orderBy") === "created_at"
      ? "created_at"
      : "updated_at";

  const sortBy =
    searchParams.get("sortBy") === "asc" ? "asc" : "desc";

  const updateFilters = useCallback(
    (key: "category" | "tag", id: number) => {
      const params = new URLSearchParams(searchParams.toString());
      const current = params.getAll(key);
      const value = String(id);
      const exists = current.includes(value);

      params.delete(key);

      const next = exists
        ? current.filter((item) => item !== value)
        : [...current, value];

      next.forEach((item) => params.append(key, item));
      params.delete("page");

      const query = params.toString();

      router.push(
        query ? `${pathname}?${query}#articles` : `${pathname}#articles`,
        {scroll: false},
      );
    },
    [pathname, router, searchParams],
  );

  const updateSorting = useCallback(
    (key: "orderBy" | "sortBy", value: string) => {
      const params = new URLSearchParams(searchParams.toString());

      params.set(key, value);
      params.delete("page");

      const query = params.toString();

      router.push(
        query ? `${pathname}?${query}#articles` : `${pathname}#articles`,
        {scroll: false},
      );
    },
    [pathname, router, searchParams],
  );

  const clearFilters = useCallback(() => {
    const params = new URLSearchParams(searchParams.toString());

    params.delete("category");
    params.delete("tag");
    params.delete("page");

    const query = params.toString();

    router.push(
      query ? `${pathname}?${query}#articles` : `${pathname}#articles`,
      {scroll: false},
    );
  }, [pathname, router, searchParams]);

  const selectedCategoryFilters = useMemo(
    () => categories
      .filter((item) => selectedCategories.includes(item.databaseId))
      .map((item) => ({
        id: item.databaseId,
        name: item.name,
      })),
    [categories, selectedCategories],
  );

  const selectedTagFilters = useMemo(
    () => tags
      .filter((item) => selectedTags.includes(item.databaseId))
      .map((item) => ({
        id: item.databaseId,
        name: item.name,
      })),
    [tags, selectedTags],
  );

  const selectedCount = selectedCategories.length + selectedTags.length;

  return (
    <section className="mb-8 rounded-2xl border border-white/[0.07] bg-[#171c28] p-3 shadow-lg shadow-black/10 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-indigo-400/15 bg-indigo-400/10 text-indigo-300">
            <Filter size={18}/>
          </span>

          <div className="min-w-0">
            <h3 className="text-sm font-bold text-white sm:text-base">
              Filter articles
            </h3>
            <p className="mt-0.5 text-[11px] text-[#8992aa]">
              Find articles by category or topic
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {selectedCount > 0 && (
            <>
              <span className="rounded-full border border-indigo-400/20 bg-indigo-400/10 px-2.5 py-1 text-[10px] font-medium text-indigo-200">
                {selectedCount} active
              </span>

              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center gap-1 rounded-lg px-2 py-2 text-xs text-[#a1a7b8] transition hover:bg-white/5 hover:text-white"
              >
                <X size={14}/>
                <span className="hidden sm:inline">Clear all</span>
                <span className="sm:hidden">Clear</span>
              </button>
            </>
          )}
        </div>
      </div>

      <div className="mt-4 grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2">
        <label className="flex min-w-0 flex-col gap-2 text-[11px] font-medium text-[#8992aa]">
          Sort by
          <select
            value={orderBy}
            onChange={(event) =>
              updateSorting(
                "orderBy",
                event.target.value,
              )
            }
            className="h-10 w-full min-w-0 rounded-lg border border-white/[0.07] bg-[#0c111b] px-3 text-xs text-white outline-none transition focus:border-indigo-400/50 focus:ring-2 focus:ring-indigo-400/10"
          >
            <option value="created_at">Creation date</option>
            <option value="updated_at">Last updated</option>
          </select>
        </label>

        <label className="flex min-w-0 flex-col gap-2 text-[11px] font-medium text-[#8992aa]">
          Sort order
          <select
            value={sortBy}
            onChange={(event) =>
              updateSorting(
                "sortBy",
                event.target.value,
              )
            }
            className="h-10 w-full min-w-0 rounded-lg border border-white/[0.07] bg-[#0c111b] px-3 text-xs text-white outline-none transition focus:border-indigo-400/50 focus:ring-2 focus:ring-indigo-400/10"
          >
            <option value="desc">Descending</option>
            <option value="asc">Ascending</option>
          </select>
        </label>
      </div>

      <div className="mt-4 grid min-w-0 grid-cols-1 gap-3 md:grid-cols-2">
        <FilterGroup
          title="Categories"
          icon={<FolderOpen size={16}/>}
          items={categories}
          selectedIds={selectedCategories}
          onToggle={(id) => updateFilters("category", id)}
          searchPlaceholder="Search categories..."
          emptyLabel="No categories available"
        />

        <FilterGroup
          title="Tags"
          icon={<TagIcon size={16}/>}
          items={tags}
          selectedIds={selectedTags}
          onToggle={(id) => updateFilters("tag", id)}
          searchPlaceholder="Search tags..."
          emptyLabel="No tags available"
        />
      </div>

      {(selectedCategoryFilters.length > 0 || selectedTagFilters.length > 0) && (
        <div className="mt-4 grid min-w-0 grid-cols-1 gap-3 border-t border-white/[0.07] pt-3 sm:grid-cols-2">
          {selectedCategoryFilters.length > 0 && (
            <div className="min-w-0">
              <p className="mb-2 text-[11px] font-medium text-[#8992aa]">
                Active categories ({selectedCategoryFilters.length})
              </p>

              <div className="flex max-h-32 min-w-0 flex-wrap gap-2 overflow-y-auto overscroll-contain pr-1 [scrollbar-color:#394258_transparent] scrollbar-thin">
                {selectedCategoryFilters.map((item) => (
                  <button
                    key={`category-${item.id}`}
                    type="button"
                    onClick={() => updateFilters("category", item.id)}
                    className="inline-flex max-w-full min-w-0 items-center gap-1.5 rounded-full border border-indigo-400/20 bg-indigo-400/10 py-1.5 pl-3 pr-2 text-[11px] text-indigo-200 transition hover:border-rose-400/30 hover:bg-rose-400/10 hover:text-rose-200"
                    title={`Remove ${item.name}`}
                  >
                    <span className="max-w-48 truncate">{item.name}</span>
                    <X size={12} className="shrink-0"/>
                  </button>
                ))}
              </div>
            </div>
          )}

          {selectedTagFilters.length > 0 && (
            <div className="min-w-0">
              <p className="mb-2 text-[11px] font-medium text-[#8992aa]">
                Active tags ({selectedTagFilters.length})
              </p>

              <div className="flex max-h-32 min-w-0 flex-wrap gap-2 overflow-y-auto overscroll-contain pr-1 [scrollbar-color:#394258_transparent] scrollbar-thin">
                {selectedTagFilters.map((item) => (
                  <button
                    key={`tag-${item.id}`}
                    type="button"
                    onClick={() => updateFilters("tag", item.id)}
                    className="inline-flex max-w-full min-w-0 items-center gap-1.5 rounded-full border border-indigo-400/20 bg-indigo-400/10 py-1.5 pl-3 pr-2 text-[11px] text-indigo-200 transition hover:border-rose-400/30 hover:bg-rose-400/10 hover:text-rose-200"
                    title={`Remove ${item.name}`}
                  >
                    <span className="max-w-48 truncate">{item.name}</span>
                    <X size={12} className="shrink-0"/>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
