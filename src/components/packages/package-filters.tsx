"use client";

import { Search, SlidersHorizontal, X } from "lucide-react";
import { PACKAGE_CATEGORIES } from "@/lib/data/packages";
import type { PackageCategory } from "@/lib/types";
import { cn } from "@/lib/utils";

interface PackageFiltersProps {
  query: string;
  onQueryChange: (value: string) => void;
  category: PackageCategory | "All";
  onCategoryChange: (value: PackageCategory | "All") => void;
  resultCount: number;
}

export function PackageFilters({
  query,
  onQueryChange,
  category,
  onCategoryChange,
  resultCount,
}: PackageFiltersProps) {
  return (
    <div className="rounded-2xl border border-line bg-white p-4 shadow-[0_16px_40px_-34px_rgba(6,61,45,0.4)] sm:p-5">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:max-w-sm">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <label htmlFor="package-search" className="sr-only">
            Search packages
          </label>
          <input
            id="package-search"
            type="search"
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            placeholder="Search by package, hotel, or city…"
            className="field-input pl-10 pr-10"
          />
          {query ? (
            <button
              type="button"
              onClick={() => onQueryChange("")}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 grid h-6 w-6 -translate-y-1/2 place-items-center rounded-full text-muted transition-colors hover:bg-brand-light hover:text-brand"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          ) : null}
        </div>

        <div className="flex items-center gap-2 text-xs text-muted">
          <SlidersHorizontal className="h-3.5 w-3.5" />
          <span>
            <strong className="font-semibold text-ink">{resultCount}</strong>{" "}
            {resultCount === 1 ? "journey" : "journeys"} found
          </span>
        </div>
      </div>

      <div
        className="chip-rail mt-4"
        role="group"
        aria-label="Filter by package category"
      >
        {PACKAGE_CATEGORIES.map((item) => {
          const active = category === item;
          return (
            <button
              key={item}
              type="button"
              aria-pressed={active}
              onClick={() => onCategoryChange(item)}
              className={cn(
                "shrink-0 rounded-full border px-3.5 py-2 text-[0.72rem] font-semibold transition-all",
                active
                  ? "border-brand bg-brand text-white shadow-sm"
                  : "border-line bg-white text-ink/65 hover:border-brand/30 hover:bg-brand-mist hover:text-brand",
              )}
            >
              {item}
            </button>
          );
        })}
      </div>
    </div>
  );
}
