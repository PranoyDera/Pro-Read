"use client";

import type { LibrarySortOption } from "@/app/Service/LibraryService";
import { Button } from "../ui/Button";

type LibraryHeaderProps = {
  sort: LibrarySortOption;
  onSortChange: (nextSort: LibrarySortOption) => void;
};

const SORT_OPTIONS: { label: string; value: LibrarySortOption }[] = [
  { label: "Recent", value: "recent" },
  { label: "Title", value: "title" },
  { label: "Author", value: "author" },
];

export default function LibraryHeader({ sort, onSortChange }: LibraryHeaderProps) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:justify-between sm:items-center">
      <div>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold">Your Library</h1>
        <p
          style={{ fontFamily: "Manrope, sans-serif" }}
          className="text-sm sm:text-base lg:text-lg text-[#C7C4D7]"
        >
          Manage your intellectual sanctuary and curated collection.
        </p>
      </div>

      <div className="flex flex-wrap gap-1.5 sm:gap-2 rounded-full border border-white/10 bg-white/[0.04] backdrop-blur-md p-1.5 self-start sm:self-auto">
        {SORT_OPTIONS.map((option) => {
          const isActive = sort === option.value;
          return (
            <Button
              key={option.value}
              type="button"
              onClick={() => onSortChange(option.value)}
              style={{ fontFamily: "Manrope, sans-serif" }}
              className={
                isActive
                  ? "px-4 py-1.5 bg-indigo-500/25 border border-indigo-400/30 rounded-full text-indigo-100 hover:bg-indigo-500/35 transition-colors cursor-pointer"
                  : "px-4 py-1.5 bg-transparent rounded-full text-slate-300 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
              }
            >
              {option.label}
            </Button>
          );
        })}
      </div>
    </div>
  );
}
