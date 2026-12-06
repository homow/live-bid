"use client";

import {Filter, X} from "lucide-react";
import {useCallback, useMemo} from "react";
import type {ArchivePostView} from "../../types";
import {usePathname, useRouter, useSearchParams} from "next/navigation";

interface ArchiveFiltersProps {
  posts: ArchivePostView[];
}

export default function ArchiveFilters({posts}: ArchiveFiltersProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const selectedCategories = useMemo(
    () => searchParams.getAll("category").map(Number).filter(Number.isInteger),
    [searchParams],
  );

  const selectedTags = useMemo(
    () => searchParams.getAll("tag").map(Number).filter(Number.isInteger),
    [searchParams],
  );

  const categories = useMemo(() => {
    const items = new Map<number, { databaseId: number; name: string; slug: string }>();

    posts.forEach((post) => {
      post.categories.nodes.forEach((category) => {
        items.set(category.databaseId, category);
      });
    });

    return Array.from(items.values());
  }, [posts]);

  const tags = useMemo(() => {
    const items = new Map<number, { databaseId: number; name: string; slug: string }>();

    posts.forEach((post) => {
      post.tags.nodes.forEach((tag) => {
        items.set(tag.databaseId, tag);
      });
    });

    return Array.from(items.values());
  }, [posts]);

  const updateFilters = useCallback(
    (key: "category" | "tag", id: number) => {
      const params = new URLSearchParams(searchParams.toString());
      const current = params.getAll(key);
      const exists = current.includes(String(id));

      params.delete(key);

      const next = exists
        ? current.filter((value) => value !== String(id))
        : [...current, String(id)];

      next.forEach((value) => params.append(key, value));

      params.delete("page");

      const query = params.toString();
      router.push(query ? `${pathname}?${query}#articles` : `${pathname}#articles`);
    },
    [pathname, router, searchParams],
  );

  const clearFilters = () => {
    const params = new URLSearchParams(searchParams.toString());

    params.delete("category");
    params.delete("tag");
    params.delete("page");

    const query = params.toString();

    router.push(query ? `${pathname}?${query}#articles` : `${pathname}#articles`);
  };

  const hasFilters = selectedCategories.length > 0 || selectedTags.length > 0;

  return (
    <section className="mb-8 rounded-2xl border border-white/[0.07] bg-[#171c28] p-5">
      <div className="mb-5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-white">
          <Filter size={17} className="text-indigo-300"/>
          <h3 className="font-bold">Filter Articles</h3>
        </div>

        {hasFilters && (
          <button
            type="button"
            onClick={clearFilters}
            className="flex items-center gap-1.5 text-xs text-[#a1a7b8] transition hover:text-white"
          >
            <X size={14}/>
            Clear filters
          </button>
        )}
      </div>

      <div className="space-y-5">
        <div>
          <p className="mb-3 text-xs font-medium text-[#8992aa]">
            Categories
          </p>

          <div className="flex flex-wrap gap-2">
            {categories.map((category) => {
              const active = selectedCategories.includes(category.databaseId);

              return (
                <button
                  key={category.databaseId}
                  type="button"
                  onClick={() => updateFilters("category", category.databaseId)}
                  className={`rounded-full border px-3 py-2 text-xs transition ${
                    active
                      ? "border-indigo-400/40 bg-indigo-500/15 text-indigo-200"
                      : "border-white/[0.07] bg-white/3 text-[#a1a7b8] hover:border-white/20 hover:text-white"
                  }`}
                >
                  {category.name.toLocaleLowerCase() === 'uncategorized' ? 'Uncategorized' : category.name}
                </button>
              );
            })}

            {!categories.length && (
              <span className="text-xs text-[#77819e]">
                No categories available
              </span>
            )}
          </div>
        </div>

        <div>
          <p className="mb-3 text-xs font-medium text-[#8992aa]">
            Tags
          </p>

          <div className="flex flex-wrap gap-2">
            {tags.map((tag) => {
              const active = selectedTags.includes(tag.databaseId);

              return (
                <button
                  key={tag.databaseId}
                  type="button"
                  onClick={() => updateFilters("tag", tag.databaseId)}
                  className={`rounded-full border px-3 py-2 text-xs transition ${
                    active
                      ? "border-indigo-400/40 bg-indigo-500/15 text-indigo-200"
                      : "border-white/[0.07] bg-white/3 text-[#a1a7b8] hover:border-white/20 hover:text-white"
                  }`}
                >
                  {tag.name}
                </button>
              );
            })}

            {!tags.length && (
              <span className="text-xs text-[#77819e]">
                No tags available
              </span>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
