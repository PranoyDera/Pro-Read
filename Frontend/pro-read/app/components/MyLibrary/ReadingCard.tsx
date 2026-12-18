"use client";

import Link from "next/link";
import { Bookmark } from "lucide-react";
import type { LibraryBookItem } from "@/app/Service/LibraryService";
import { Button } from "../ui/Button";

type ReadingCardProps = {
  item: LibraryBookItem | null;
};

export default function ReadingCard({ item }: ReadingCardProps) {
  if (!item) {
    return (
      <div className="lg:col-span-2 bg-[#1A1D22] rounded-lg p-6 sm:p-8 flex flex-col justify-center items-start gap-3">
        <p
          style={{ fontFamily: "Manrope, sans-serif" }}
          className="text-xs font-bold text-[#D1BCFF] uppercase"
        >
          Primary Reading
        </p>
        <h2
          style={{ fontFamily: "Manrope, sans-serif" }}
          className="text-2xl sm:text-3xl font-bold text-white"
        >
          No story in progress yet
        </h2>
        <p className="text-sm text-gray-400">
          Start reading a story from Discover to see your progress here.
        </p>
        <Link href="/discover">
          <Button className="bg-[#5D5FEF] hover:bg-[#4e50d6] transition px-4 py-3 rounded-md text-sm font-medium text-white h-11 cursor-pointer">
            Explore Stories
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="lg:col-span-2 bg-[#1A1D22] rounded-lg flex flex-col sm:flex-row">
      {/* Book Cover */}
      <div className="w-full sm:w-[230px] h-56 sm:h-full bg-[#0C0E12] rounded-t-lg sm:rounded-t-none sm:rounded-l-lg overflow-hidden shrink-0">
        <img
          src={item.cover}
          alt={item.title}
          className="w-full h-full object-cover"
        />
      </div>

      {/* Content */}
      <div className="flex flex-col justify-between flex-1 p-6 gap-4">
        {/* Top Content */}
        <div className="w-full sm:w-75 space-y-2">
          <p
            style={{ fontFamily: "Manrope, sans-serif" }}
            className="text-xs font-bold text-[#D1BCFF] uppercase"
          >
            Primary Reading
          </p>

          <h2
            style={{ fontFamily: "Manrope, sans-serif" }}
            className="text-3xl sm:text-4xl font-bold"
          >
            {item.title}
          </h2>

          <p
            style={{ fontFamily: "Manrope, sans-serif" }}
            className="text-sm text-gray-400"
          >
            By {item.author}
          </p>
        </div>

        {/* Progress */}
        <div className="space-y-2 w-full sm:w-75">
          <div className="flex justify-between text-xs">
            <span
              style={{ fontFamily: "Manrope, sans-serif" }}
              className="text-[#E1E2E7]"
            >
              {item.progress}% Completed
            </span>
            <span
              style={{ fontFamily: "Manrope, sans-serif" }}
              className="text-[#C1C1FF]"
            >
              {item.pagesRemaining > 0
                ? `${item.pagesRemaining} pages to go`
                : "In progress"}
            </span>
          </div>

          <div className="w-full h-1.5 bg-[#2A2E35] rounded-full overflow-hidden">
            <div
              className="h-1.5 bg-[#BFAAFF] rounded-full"
              style={{ width: `${item.progress}%` }}
            />
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-3 mt-2">
          <Link href={`/readStory/${item.id}`}>
            <Button className="bg-[#5D5FEF] hover:bg-[#4e50d6] transition px-4 py-3 rounded-md text-sm font-medium text-white h-12 cursor-pointer">
              Resume Reading
            </Button>
          </Link>

          <button
            type="button"
            aria-label="Bookmark story"
            className="w-12 h-12 flex items-center justify-center rounded-md bg-[#2A2E35]"
          >
            <Bookmark className="w-6 h-6 text-gray-300" />
          </button>
        </div>
      </div>
    </div>
  );
}
